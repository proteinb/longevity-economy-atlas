const field = document.querySelector('#embed-code');
const status = document.querySelector('#copy-status');

document.querySelector('#copy-embed-code').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = '已复制嵌入代码。';
  } catch {
    field.focus();
    field.select();
    status.textContent = '已选中嵌入代码，可手动复制。';
  }
});
