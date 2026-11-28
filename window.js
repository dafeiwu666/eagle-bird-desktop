const library = document.querySelector('#library');
const status = document.querySelector('#status');
const buttons = Array.from(document.querySelectorAll('button'));
const update = document.querySelector('#update-existing');
eagle.onPluginCreate(plugin => {
  try {
    start(plugin.path);
  } catch (error) {
    library.textContent = 'bird-eagle手机电脑互导无法启动';
    status.textContent = error.message;
  }
});

function start(root) {
  const fs = require('node:fs/promises');
  const path = require('node:path');
  const os = require('node:os');
  const fromPlugin = require('node:module').createRequire(path.join(root, 'window.js'));
  const { exportPack, importPack, libraryScope } = fromPlugin('./bridge');
  const filters = [{ name: 'Bird 交换包', extensions: ['birdpack'] }];
  let busy = false;
  const dataPath = path.join(process.env.APPDATA || os.homedir(), 'Bird Eagle Bridge');
  const indexPath = path.join(dataPath, 'transfers.json');

  async function readIndex() {
    try { return JSON.parse(await fs.readFile(indexPath, 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
  }
  async function writeIndex(index) {
    await fs.mkdir(dataPath, { recursive: true });
    const temporary = indexPath + '.tmp';
    await fs.writeFile(temporary, JSON.stringify(index), 'utf8');
    await fs.rename(temporary, indexPath);
  }
  function setStatus(message) { status.textContent = message; }
  async function refreshLibrary() {
    if (busy) return;
    try {
      const scope = await libraryScope(eagle);
      library.textContent = '当前素材库 · ' + scope.name;
      buttons.forEach(button => { button.disabled = false; });
    } catch (error) {
      library.textContent = '请先打开一个 Eagle 素材库';
      setStatus(error.message);
      buttons.forEach(button => { button.disabled = true; });
    }
  }
  async function run(action) {
    if (busy) return;
    busy = true;
    buttons.forEach(button => { button.disabled = true; });
    setStatus('');
    try { await action(); }
    catch (error) { setStatus('操作失败：' + error.message); }
    finally { busy = false; await refreshLibrary(); }
  }
  function exportItems(selected) {
    return run(async () => {
      const scope = await libraryScope(eagle);
      const items = await (selected ? eagle.item.getSelected() : eagle.item.getAll());
      const active = items.filter(item => !item.isDeleted);
      if (!active.length) { setStatus(selected ? '请先在 Eagle 中选中素材。' : '当前素材库没有可导出的素材。'); return; }
      const result = await eagle.dialog.showSaveDialog({
        title: '导出 Bird 交换包', defaultPath: 'Eagle-' + new Date().toISOString().slice(0, 10) + '.birdpack', filters
      });
      if (result.canceled || !result.filePath) return;
      const destination = result.filePath.toLowerCase().endsWith('.birdpack') ? result.filePath : result.filePath + '.birdpack';
      setStatus('正在导出 ' + active.length + ' 项素材…');
      await exportPack(eagle, scope, active, destination, await readIndex(), selected);
      setStatus('已导出 ' + active.length + ' 项素材。\n' + destination);
    });
  }
  document.querySelector('#selected').onclick = () => exportItems(true);
  document.querySelector('#all').onclick = () => exportItems(false);
  document.querySelector('#import').onclick = () => run(async () => {
    const result = await eagle.dialog.showOpenDialog({ title: '选择 Bird 交换包', properties: ['openFile'], filters });
    if (result.canceled || !result.filePaths?.length) return;
    const scope = await libraryScope(eagle);
    const merge = update.checked;
    const index = await readIndex();
    setStatus('正在校验交换包…');
    const report = await importPack(eagle, scope, result.filePaths[0], index, () => writeIndex(index),
      (done, total) => setStatus('正在导入 ' + done + ' / ' + total + ' 项素材…'), merge);
    const messages = ['新增 ' + report.added + ' 项，更新 ' + report.updated + ' 项，跳过 ' + report.skipped + ' 项。'];
    if (report.conflicts) messages.push('原件不同或无法校验 ' + report.conflicts + ' 项，保留 Eagle 现有版本。');
    if (report.errors.length) messages.push('需检查 ' + report.errors.length + ' 项。', ...report.errors.slice(0, 15));
    setStatus(messages.join('\n'));
  });
  eagle.onPluginRun(refreshLibrary);
  eagle.onLibraryChanged?.(refreshLibrary);
  refreshLibrary();
}
