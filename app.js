(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var SAMPLE = [
    'region,January,February,March',
    'North,1240,1310,1180',
    'South,987,1024,1105'
  ].join('\n');

  var state = { rows: null, output: null, fileName: 'data.csv' };

  function toCSV(rows) {
    return '\uFEFF' + rows.map(function (row) {
      return row.map(function (cell) {
        var s = String(cell == null ? '' : cell);
        return /[",\r\n]/.test(s) || /^[+=@]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n') + '\r\n';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function load(text, name) {
    var rows = TRANSPOSECSV.parseCsv(text);
    if (!rows.length) { alert('That file is empty.'); return; }
    state.rows = rows;
    if (name) state.fileName = name;
    $('workspace').classList.remove('hidden');
    $('result').classList.remove('hidden');
    render();
    $('workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function render() {
    if (!state.rows) return;
    var out = TRANSPOSECSV.transpose(state.rows);
    if (out.reason) {
      $('summary').innerHTML = '<span class="warn">' + escapeHtml(out.reason) + '</span>';
      $('preview').innerHTML = '';
      $('download').disabled = true;
      state.output = null;
      return;
    }

    var inRows = state.rows.length;
    var inCols = (state.rows[0] || []).length;
    var summary = 'Swapped: <span class="count">' + inRows + '</span> ' + (inRows === 1 ? 'row' : 'rows') + ' and ' +
      '<span class="count">' + inCols + '</span> ' + (inCols === 1 ? 'column' : 'columns') + ' became <span class="count">' +
      out.height + '</span> ' + (out.height === 1 ? 'row' : 'rows') + ' and <span class="count">' + out.width + '</span> ' +
      (out.width === 1 ? 'column' : 'columns') + '.';
    if (out.padded) {
      summary += ' <span class="count">' + out.padded + '</span> short row' + (out.padded === 1 ? ' was' : 's were') +
        ' padded with blanks first, so the grid stayed square.';
    }
    $('summary').innerHTML = summary;

    var rows = out.rows;
    var html = '<tr>' + rows[0].map(function (cell, index) {
      return index === 0 ? '<th>' + escapeHtml(cell) + '</th>' : '<td class="mono">' + escapeHtml(cell) + '</td>';
    }).join('') + '</tr>';
    var limit = Math.min(rows.length, 12);
    for (var r = 1; r < limit; r++) {
      html += '<tr>' + rows[r].map(function (cell, index) {
        return index === 0 ? '<th>' + escapeHtml(cell) + '</th>' : '<td class="mono">' + escapeHtml(cell) + '</td>';
      }).join('') + '</tr>';
    }
    $('preview').innerHTML = html;
    $('more').textContent = rows.length > limit ? 'Showing the first ' + (limit - 1) + ' rows. The download has all of them.' : '';
    state.output = toCSV(rows);
    $('download').disabled = false;
  }

  // Reads a file as text. UTF-8 first, and only when the bytes are not valid UTF-8 does it
  // fall back: Windows-1256 when the high bytes look Arabic, Windows-1252 otherwise.
  // Reads a file as text. The sniffing lives in core.js so it can be tested: UTF-8
  // first, then the UTF-16 byte order marks Excel writes, then the code-page guess.
  function readFileText(file, done) {
    var reader = new FileReader();
    reader.onload = function () {
      var result = TRANSPOSECSV.decodeBytes(new Uint8Array(reader.result));
      done(result.text, result.encoding);
    };
    reader.readAsArrayBuffer(file);
  }

  function showEncoding(encoding) {
    var note = $('encoding-note');
    if (!note) return;
    if (encoding === 'utf-8') {
      note.textContent = '';
      note.classList.add('hidden');
      return;
    }
    note.textContent = 'Read as ' + encoding + '. If the text looks wrong, save the file as CSV UTF-8 and load it again.';
    note.classList.remove('hidden');
  }

  $('drop').addEventListener('click', function () { $('file').click(); });
  $('drop').addEventListener('dragover', function (e) { e.preventDefault(); $('drop').classList.add('hot'); });
  $('drop').addEventListener('dragleave', function () { $('drop').classList.remove('hot'); });
  $('drop').addEventListener('drop', function (e) {
    e.preventDefault();
    $('drop').classList.remove('hot');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      var file = e.dataTransfer.files[0];
      readFileText(file, function (text, encoding) { showEncoding(encoding); load(text, file.name); });
    }
  });
  $('file').addEventListener('change', function () {
    if (!this.files || !this.files[0]) return;
    var file = this.files[0];
    readFileText(file, function (text, encoding) { showEncoding(encoding); load(text, file.name); });
  });
  $('sample').addEventListener('click', function () { load(SAMPLE, 'sample-months.csv'); });
  $('paste-toggle').addEventListener('click', function () { $('paste-wrap').classList.toggle('hidden'); });
  $('paste-go').addEventListener('click', function () {
    if (!$('paste').value.trim()) return;
    load($('paste').value, 'pasted.csv');
  });

  $('download').addEventListener('click', function () {
    if (!state.output) return;
    var blob = new Blob([state.output], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = state.fileName.replace(/\.(csv|txt)$/i, '') + '-flipped.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  });

  $('reset').addEventListener('click', function () {
    state.rows = null;
    state.output = null;
    $('workspace').classList.add('hidden');
    $('result').classList.add('hidden');
    $('paste').value = '';
    $('file').value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
