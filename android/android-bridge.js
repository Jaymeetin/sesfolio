// Loaded first in the Android app only. Hands downloads and printing to Android,
// because an app's built-in browser cannot save blob downloads or print on its own.
(()=>{
 const A=window.SESfolioAndroid;if(!A)return;
 document.documentElement.classList.add('android-app');
 const css=document.createElement('style');
 css.textContent='[data-cmd="install"]{display:none!important}';
 document.head.appendChild(css);
 const save=async(href,name)=>{
  try{
   const blob=await (await fetch(href)).blob();
   const reader=new FileReader();
   reader.onload=()=>A.saveFile(name||'SESfolio-file',blob.type||'application/octet-stream',String(reader.result).split(',')[1]||'');
   reader.onerror=()=>A.toast('Could not save the file.');
   reader.readAsDataURL(blob);
  }catch{A.toast('Could not save the file.');}
 };
 const isFile=a=>a.hasAttribute('download')&&/^(blob:|data:)/.test(a.href);
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(isFile(this)){save(this.href,this.getAttribute('download'));return;}return click.call(this);};
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[download]');if(a&&isFile(a)){e.preventDefault();save(a.href,a.getAttribute('download'));}},true);
 window.print=()=>A.print(document.title||'SESfolio');
})();
