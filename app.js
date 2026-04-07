/* Minimal, clean resize logic */
const els = {
  fileInput: document.getElementById('file-input'),
  btnSelect: document.getElementById('btn-select'),
  fileArea: document.getElementById('file-area'),
  previewImg: document.getElementById('preview-img'),
  previewArea: document.getElementById('preview-area'),
  widthInput: document.getElementById('width-input'),
  heightInput: document.getElementById('height-input'),
  keepRatio: document.getElementById('keep-ratio'),
  downloadLink: document.getElementById('download-link'),
  clearBtn: document.getElementById('btn-clear')
};

let original = {w:0,h:0,file:null,bitmap:null};
let lastObjectUrl = null;

function reset() {
  original = {w:0,h:0,file:null,bitmap:null};
  els.previewImg.style.display='none';
  els.previewImg.src='';
  els.previewArea.querySelector('.preview-placeholder').style.display='block';
  els.widthInput.value='';
  els.heightInput.value='';
  els.downloadLink.removeAttribute('href');
}

async function handleFile(file){
  if(!file) return;
  const type = file.type || '';
  if(!/(png|jpeg|jpg)/i.test(type)) { alert('Formato no soportado. Usa PNG o JPG.'); return; }
  original.file = file;
  // createImageBitmap is reliable and fast
  try{
    const bitmap = await createImageBitmap(file);
    original.bitmap = bitmap;
    original.w = bitmap.width; original.h = bitmap.height;
    // show preview from original file for fidelity
    if(lastObjectUrl) URL.revokeObjectURL(lastObjectUrl);
    lastObjectUrl = URL.createObjectURL(file);
    els.previewImg.src = lastObjectUrl;
    els.previewImg.style.display='block';
    els.previewArea.querySelector('.preview-placeholder').style.display='none';

    els.widthInput.value = original.w;
    els.heightInput.value = original.h;
    updateDownload();
  }catch(err){
    console.error(err); alert('Error cargando la imagen');
  }
}

function clampInt(v, min=1, max=10000){ v = parseInt(v)||0; return Math.max(min, Math.min(max, v)); }

function updateDownload(){
  if(!original.bitmap) return;
  const w = clampInt(els.widthInput.value,1,8000);
  const h = clampInt(els.heightInput.value,1,8000);
  // draw to canvas
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,w,h);
  // draw with high quality
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(original.bitmap, 0, 0, original.bitmap.width, original.bitmap.height, 0, 0, w, h);
  // preview show full resized result (ensures not cropped)
  try{
    const dataUrl = canvas.toDataURL('image/png');
    els.previewImg.src = dataUrl; els.previewImg.style.display='block';
    els.previewArea.querySelector('.preview-placeholder').style.display='none';
  }catch(e){console.warn('preview fallback',e)}

  // prepare blob for download
  canvas.toBlob(function(blob){
    if(!blob){ // fallback
      const url = canvas.toDataURL('image/png');
      els.downloadLink.href = url; els.downloadLink.download = 'resized.png';
    }else{
      if(lastObjectUrl) URL.revokeObjectURL(lastObjectUrl);
      lastObjectUrl = URL.createObjectURL(blob);
      els.downloadLink.href = lastObjectUrl; els.downloadLink.download = 'resized.png';
    }
  }, 'image/png');
}

// keep ratio behavior
function onWidthChange(){
  if(!original.bitmap) return;
  const w = clampInt(els.widthInput.value,1,8000);
  if(els.keepRatio.checked){
    const h = Math.round((w / original.w) * original.h);
    els.heightInput.value = h;
  }
  updateDownload();
}
function onHeightChange(){
  if(!original.bitmap) return;
  const h = clampInt(els.heightInput.value,1,8000);
  if(els.keepRatio.checked){
    const w = Math.round((h / original.h) * original.w);
    els.widthInput.value = w;
  }
  updateDownload();
}

// drag & drop
['dragenter','dragover','dragleave','drop'].forEach(ev=>{
  els.fileArea.addEventListener(ev, e=>{ e.preventDefault(); e.stopPropagation(); });
});
els.fileArea.addEventListener('dragover', ()=> els.fileArea.classList.add('drag-over'));
els.fileArea.addEventListener('dragleave', ()=> els.fileArea.classList.remove('drag-over'));
els.fileArea.addEventListener('drop', e=>{
  els.fileArea.classList.remove('drag-over');
  const f = (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
  if(f) handleFile(f);
});

// file select
els.btnSelect.addEventListener('click', ()=> els.fileInput.click());
els.fileInput.addEventListener('change', e=>{ const f = e.target.files && e.target.files[0]; if(f) handleFile(f); });

els.widthInput.addEventListener('input', onWidthChange);
els.heightInput.addEventListener('input', onHeightChange);
els.keepRatio.addEventListener('change', ()=>{/* noop */});

els.clearBtn.addEventListener('click', ()=>{ reset(); });

// init
reset();
