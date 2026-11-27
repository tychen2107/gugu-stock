const installButton = document.querySelector('#install');
let promptEvent;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  promptEvent = event;
  installButton.hidden = false;
});
window.addEventListener('appinstalled', () => {
  promptEvent = null;
  installButton.hidden = true;
});
installButton.onclick = async () => {
  if (!promptEvent) return;
  const prompt = promptEvent;
  promptEvent = null;
  installButton.hidden = true;
  await prompt.prompt();
};
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('PWA registration:', error));
}
