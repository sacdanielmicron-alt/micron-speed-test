async function fetchIPInfo() {
  try {
    const resp = await fetch('https://ipinfo.io/json?token=YOUR_TOKEN');
    const j = await resp.json();
    return j;
  } catch (e) {
    return null;
  }
}
async function measureDownload() {
  const sizeBytes = 5 * 1024 * 1024;
  const url = 'https://eu.httpbin.org/stream-bytes/' + sizeBytes;
  const start = performance.now();
  await fetch(url);
  const duration = (performance.now() - start) / 1000;
  const bits = sizeBytes * 8;
  const mbps = (bits / duration) / (1024 * 1024);
  return mbps;  
}
async function measureUpload() {
  const sizeBytes = 2 * 1024 * 1024;
  const url = 'https://ptsv2.com/t/your-endpoint/post';
  const data = new Uint8Array(sizeBytes);
  const start = performance.now();
  await fetch(url, {method: 'POST', body: data});
  const duration = (performance.now() - start) / 1000;
  const bits = sizeBytes * 8;
  const mbps = (bits / duration) / (1024 * 1024);
  return mbps;
}
async function measurePing() {
  const url = 'https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png';
  const start = performance.now();
  await fetch(url, {cache: 'no-store'});
  const duration = performance.now() - start;
  return duration;
}
async function runTest() {
  document.querySelector('.results').style.display = 'block';
  const down = await measureDownload();
  const up = await measureUpload().catch(_=>0);
  const ping = await measurePing();
  document.getElementById('res-down').innerText = down.toFixed(2) + ' Mbps';
  document.getElementById('res-up').innerText = up.toFixed(2) + ' Mbps';
  document.getElementById('res-ping').innerText = ping.toFixed(1) + ' ms';
  document.getElementById('res-jitter').innerText = '—';  
}
window.addEventListener('load', async () => {
  const info = await fetchIPInfo();
  if (info) {
    document.getElementById('user-ip').innerText = info.ip;
    document.getElementById('user-isp').innerText = info.org || '—';
  } else {
    document.getElementById('user-ip').innerText = '—';
  }
  document.getElementById('btnStart').addEventListener('click', () => {
    runTest();
  });
  document.getElementById('btnCopy').addEventListener('click', () => {
    const text = `
  Provedor: ${document.getElementById('prov').value}
  Download: ${document.getElementById('res-down').innerText}
  Upload: ${document.getElementById('res-up').innerText}
  Ping: ${document.getElementById('res-ping').innerText}
    `;
    navigator.clipboard.writeText(text);
    alert('Resultado copiado!');
  });
  document.getElementById('btnDownload').addEventListener('click', () => {
    const text = `
Provedor: ${document.getElementById('prov').value}
Download: ${document.getElementById('res-down').innerText}
Upload: ${document.getElementById('res-up').innerText}
Ping: ${document.getElementById('res-ping').innerText}
    `;
    const blob = new Blob([text], {type: 'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'speedtest.txt';
    a.click();
  });
});