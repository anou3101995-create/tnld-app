/* TNLD app shared document store.
 *
 * Every document module (cargo receipt, invoice/PVO, manual invoice, delivery rows)
 * reads and writes through this one object so numbers can be reported together.
 * Data stays in this browser only (localStorage). No server, no network, no login.
 *
 * API (stable, do not rename):
 *   TNLDStore.KINDS                      -> ['cargo', 'invoice', 'manual']
 *   TNLDStore.list(kind)                 -> array of saved documents (copy)
 *   TNLDStore.get(kind, id)              -> one document or null
 *   TNLDStore.save(kind, doc)            -> saved document (adds id/createdAt/updatedAt)
 *   TNLDStore.remove(kind, id)           -> true
 *   TNLDStore.uid(prefix)                -> new id string
 *   TNLDStore.deliveryRows()             -> delivery rows of the existing app (read only)
 *   TNLDStore.onChange(fn)               -> subscribe; returns an unsubscribe function
 *   TNLDStore.sum(kind, pick)            -> number, sum of pick(doc) over all documents
 */
(function (global) {
  'use strict';

  var PREFIX = 'tnld.docs.v1.';
  var KINDS = ['cargo', 'invoice', 'manual', 'ho'];
  var ROWS_KEY = 'tnld.rows.v1';
  var listeners = [];

  function storageKey(kind) {
    return PREFIX + kind;
  }

  function assertKind(kind) {
    if (KINDS.indexOf(kind) < 0) {
      throw new Error('unknown document kind: ' + kind);
    }
  }

  function read(kind) {
    assertKind(kind);
    try {
      var raw = global.localStorage.getItem(storageKey(kind));
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function write(kind, list) {
    assertKind(kind);
    global.localStorage.setItem(storageKey(kind), JSON.stringify(list));
    notify(kind);
    return list;
  }

  function notify(kind) {
    listeners.slice().forEach(function (fn) {
      try {
        fn(kind);
      } catch (e) {
        /* a listener must never break a save */
      }
    });
  }

  function uid(prefix) {
    return (prefix || 'doc') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function list(kind) {
    return read(kind).slice();
  }

  function get(kind, id) {
    var hit = read(kind).filter(function (doc) {
      return doc && doc.id === id;
    });
    return hit.length ? hit[0] : null;
  }

  function save(kind, doc) {
    var rows = read(kind);
    var now = new Date().toISOString();
    var copy = {};
    Object.keys(doc || {}).forEach(function (key) {
      copy[key] = doc[key];
    });
    if (!copy.id) {
      copy.id = uid(kind);
      copy.createdAt = now;
    }
    copy.updatedAt = now;
    var index = -1;
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i] && rows[i].id === copy.id) {
        index = i;
        break;
      }
    }
    if (index >= 0) {
      rows[index] = copy;
    } else {
      rows.push(copy);
    }
    write(kind, rows);
    return copy;
  }

  function remove(kind, id) {
    var rows = read(kind).filter(function (doc) {
      return !doc || doc.id !== id;
    });
    write(kind, rows);
    return true;
  }

  function deliveryRows() {
    try {
      var raw = global.localStorage.getItem(ROWS_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function onChange(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (item) {
        return item !== fn;
      });
    };
  }

  function exportAll() {
    var snapshot = { version: 1, exportedAt: new Date().toISOString(), documents: {}, rows: deliveryRows() };
    KINDS.forEach(function (kind) { snapshot.documents[kind] = list(kind); });
    return JSON.stringify(snapshot, null, 2);
  }

  function importAll(json) {
    var data = typeof json === 'string' ? JSON.parse(json) : json;
    if (!data || typeof data !== 'object' || !data.documents || typeof data.documents !== 'object') {
      throw new Error('invalid backup format');
    }
    var docs = {};
    KINDS.forEach(function (kind) {
      var items = data.documents[kind];
      if (!Array.isArray(items)) throw new Error('backup missing document list: ' + kind);
      docs[kind] = items;
    });
    if (!Array.isArray(data.rows)) throw new Error('backup missing delivery rows');
    KINDS.forEach(function (kind) { global.localStorage.setItem(storageKey(kind), JSON.stringify(docs[kind])); });
    global.localStorage.setItem(ROWS_KEY, JSON.stringify(data.rows));
    KINDS.forEach(notify);
    return true;
  }

  function sum(kind, pick) {
    return read(kind).reduce(function (total, doc) {
      var value = pick ? pick(doc) : 0;
      return total + (typeof value === 'number' && isFinite(value) ? value : 0);
    }, 0);
  }

  global.TNLDStore = {
    KINDS: KINDS,
    list: list,
    get: get,
    save: save,
    remove: remove,
    uid: uid,
    deliveryRows: deliveryRows,
    onChange: onChange,
    sum: sum,
    exportAll: exportAll,
    importAll: importAll
  };
})(window);
