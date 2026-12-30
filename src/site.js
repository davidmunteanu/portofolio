(() => {
  // Use the same ordered dither across the whole campus photo, before CSS crops it.
  const source = document.querySelector('.campus');
  const canvas = document.querySelector('#sky');
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  const palette = [0x142967,0x214196,0x4168c1,0x749be3,0xaccafe,0xdbeaff,0xfafdff];
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function paint() {
    if (!source.naturalWidth) return;
    const {width, height} = canvas;
    ctx.drawImage(source, 0, 0, width, height);
    const frame = ctx.getImageData(0, 0, width, height);
    const pixels = frame.data;
    for (let y=0, i=0; y<height; y++) {
      for (let x=0; x<width; x++, i+=4) {
        const value = pixels[i]*0.26 + pixels[i+1]*0.62 + pixels[i+2]*0.12;
        const threshold = bayer[(y%4)*4 + x%4] / 16;
        const index = Math.floor((value - 28) / 35 + threshold);
        const rgb = palette[Math.max(0, Math.min(index, palette.length-1))];
        pixels[i] = rgb >> 16;
        pixels[i+1] = (rgb >> 8) & 255;
        pixels[i+2] = rgb & 255;
      }
    }
    ctx.putImageData(frame, 0, 0);
  }
  if (source.complete) paint();
  else source.addEventListener('load', paint);
})();
