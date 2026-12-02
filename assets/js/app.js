```css
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
body{font:14px/1.35 system-ui,Roboto,sans-serif;background:#e4e1fa;color:#1e1b4b}
#app{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:520px;margin:0 auto;background:#f6f5ff;touch-action:pan-y;display:flex;flex-direction:column;overflow:hidden}
.v{flex:1;overflow-y:auto;overscroll-behavior:contain;padding-bottom:16px}
.hd{background:linear-gradient(160deg,#4338ca,#6d4af0 60%,#5b3fe0);color:#fff;padding:calc(env(safe-area-inset-top) + 14px) 16px 38px;position:relative}
.hd:before,.hd:after{content:"";position:absolute;left:-10%;right:-10%;border-radius:50% 50% 0 0/100% 100% 0 0}
.hd:before{bottom:6px;height:24px;background:#4ade80}.hd:after{bottom:-1px;height:24px;background:#f6f5ff}
.br{display:flex;align-items:center;gap:10px;position:relative;z-index:1}.br img.lg{height:48px}.br .t{border-left:1px solid #fff6;padding-left:10px;flex:1;line-height:1.15}.br .t b{display:block;font-size:15px}
.av{width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:#fff;object-fit:cover}
.gr{position:relative;z-index:1;margin-top:10px;font-size:13px}.gr b{display:block;font-size:22px}
.bk{display:flex;align-items:center;gap:8px;position:relative;z-index:1;margin-top:10px;font-size:17px;font-weight:700}
.bk button{background:#fff3;border:0;color:#fff;width:34px;height:34px;border-radius:50%;display:grid;place-items:center}
.c{background:#fff;border-radius:18px;box-shadow:0 4px 16px #4f46e522;margin:12px 14px;padding:12px;position:relative;z-index:2}
.st{display:flex;margin-top:-10px}.st div{flex:1;text-align:center;font-size:11px;border-right:1px solid #e5e3f7}.st div:last-child{border:0}.st b{display:block;font-size:24px}.st small{font-size:11px;color:#4f46e5}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 14px}
.mc{background:linear-gradient(135deg,#eef0ff,#fff);border-radius:16px;box-shadow:0 3px 12px #4f46e51f;display:flex;overflow:hidden;position:relative;min-height:92px;cursor:pointer}
.mc img{width:42%;object-fit:cover}.mc div{padding:8px;font-size:11px;color:#667}.mc b{display:block;font-size:13px;color:#1e1b4b;margin-bottom:3px;padding-right:14px}
.mc i{position:absolute;right:6px;top:6px;width:20px;height:20px;border-radius:50%;border:1px solid #c7d2fe;background:#fff;color:#2740d8;display:grid;place-items:center}
.bd{position:absolute;background:#ef4444;color:#fff;border-radius:10px;min-width:18px;height:18px;font-size:11px;display:grid;place-items:center;padding:0 4px;font-weight:700}
.ban{display:flex;align-items:center;gap:10px;background:linear-gradient(90deg,#e0ecff,#eaf8ee);border-radius:16px;margin:12px 14px;padding:10px 12px}.ban img{height:44px;margin-left:auto;border-radius:50%}
nav{display:flex;background:linear-gradient(180deg,#5b43e6,#4338ca);border-radius:24px 24px 0 0;padding:8px 6px calc(env(safe-area-inset-bottom) + 8px)}
nav a{flex:1;text-align:center;color:#fff;font-size:12px;padding:7px 0;border-radius:20px;position:relative;cursor:pointer}nav a svg{display:block;margin:0 auto 2px}nav a.on{background:#fff3}nav a .bd{top:0;right:14%}
.fl{display:flex;gap:8px;margin:12px 14px 0;flex-wrap:wrap}.fl>*{flex:1 1 40%;min-width:0}
input,select,textarea{width:100%;border:1.5px solid #ddd9f5;border-radius:12px;padding:10px 12px;font:inherit;background:#fff;color:inherit;outline:0}input:focus,select:focus,textarea:focus{border-color:#6d4af0}
.btn{background:linear-gradient(90deg,#6d4af0,#4338ca);color:#fff;border:0;border-radius:14px;padding:11px 14px;font:inherit;font-weight:600;display:inline-flex;gap:6px;align-items:center;justify-content:center;cursor:pointer}.btn.o{background:#eef0ff;color:#4338ca}.btn.r{background:#fee2e2;color:#b91c1c}.btn.s{padding:6px 10px;font-size:12px;border-radius:12px}
.th{background:linear-gradient(90deg,#4f46e5,#6d4af0);color:#fff;border-radius:14px 14px 0 0;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;font-weight:700}
.tw{overflow-x:auto;border:1px solid #ece9fb;border-radius:0 0 14px 14px}table{border-collapse:collapse;width:100%;min-width:0;font-size:12.5px}th{background:#e9e8ff;padding:8px 6px;text-align:center}td{padding:8px 4px;text-align:center;border-top:1px solid #eee}td:nth-child(2){text-align:left}th[data-s]{cursor:pointer}
.pill{display:inline-block;border-radius:12px;padding:3px 10px;font-size:11.5px;font-weight:600}.ok{background:#dcfce7;color:#15803d}.wr{background:#fef3c7;color:#b45309}.no{background:#fee2e2;color:#b91c1c}
.pb{height:6px;background:#e5e5ee;border-radius:4px;overflow:hidden;min-width:60px}.pb i{display:block;height:100%;background:#22c55e}
.row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f0eefb}.row:last-child{border:0}.row>div{flex:1;min-width:0}.row small{color:#6b7280;display:block}
.ci{width:40px;height:40px;border-radius:50%;background:#e0e7ff;color:#4338ca;display:grid;place-items:center;font-weight:700;flex:none}
.sm{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 14px 0}.sm div{border-radius:14px;padding:10px;text-align:center;background:#e8ecff;font-size:12px}.sm b{display:block;font-size:20px}
#mo{position:absolute;inset:0;background:#0007;display:none;align-items:flex-end;z-index:20}#mo.on{display:flex}#mb{background:#fff;width:100%;max-height:88%;overflow-y:auto;border-radius:22px 22px 0 0;padding:16px}
#mb h3{margin-bottom:10px}label{display:block;font-size:12px;color:#555;margin:8px 0 3px}.er{color:#b91c1c;font-size:12px}
#ts{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);background:#1e1b4b;color:#fff;border-radius:20px;padding:9px 16px;font-size:13px;z-index:30;display:none;max-width:90%;text-align:center}
.lg0{background:linear-gradient(170deg,#4f46e5,#6d4af0);flex:1;overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top) + 16px) 0 0;color:#fff;text-align:center}
.lg0 .card{background:#fff;color:#1e1b4b;border-radius:26px;margin:20px 18px 0;padding:16px;width:calc(100% - 36px);position:relative;box-shadow:0 8px 24px #0003}.lg0 .ip{position:relative;margin-top:10px}.lg0 .ip svg{position:absolute;left:12px;top:11px;color:#5b43e6}.lg0 .ip input{padding-left:44px;border-radius:16px}.lg0 .ip button{position:absolute;right:8px;top:6px;background:0;border:0;color:#5b43e6;padding:4px}
.bub{max-width:78%;padding:8px 12px;border-radius:16px;margin:6px 0;font-size:13.5px}.bub small{display:block;font-size:10px;opacity:.65;text-align:right}.me{background:#6d4af0;color:#fff;margin-left:auto;border-bottom-right-radius:4px}.th2{background:#fff;border-bottom-left-radius:4px;box-shadow:0 1px 4px #0001}
.tabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 14px 0}.tabs button{flex:none;border:0;border-radius:16px;padding:7px 12px;background:#e9e8ff;color:#4338ca;font:inherit;font-size:12.5px}.tabs .on{background:#4f46e5;color:#fff}
.tg{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid #f0eefb}.tg input{width:42px;height:22px;accent-color:#6d4af0}
details{border-bottom:1px solid #f0eefb;padding:8px 0}summary{font-weight:600;cursor:pointer}details p{margin-top:6px;color:#555}
.em{text-align:center;color:#888;padding:24px}
html,body{height:100%;overflow:hidden;overscroll-behavior:none;touch-action:pan-y;-webkit-text-size-adjust:100%;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
input,textarea{user-select:text;-webkit-user-select:text;font-size:16px!important}select{font-size:16px}img{-webkit-user-drag:none;pointer-events:none}.tw{touch-action:pan-x pan-y}.v{-webkit-overflow-scrolling:touch}
@media(max-width:360px){.hd{padding:calc(env(safe-area-inset-top) + 10px) 12px 34px}.br{gap:8px}.br img.lg{height:38px}.br .t{font-size:11px;padding-left:8px}.br .t b{font-size:12.5px}.av{width:38px;height:38px}.gr b{font-size:18px}.c{margin:10px;padding:10px}.g2,.fl,.sm,.tabs,.ban{margin-left:10px;margin-right:10px}.mc{min-height:84px}.mc b{font-size:12px}.mc div{font-size:10px;padding:6px}.st b{font-size:20px}.st div{font-size:10px}nav a{font-size:10.5px}nav a svg{width:22px;height:22px}table{font-size:11px}th,td{padding:6px 2px}.th{font-size:13px}.btn{padding:9px 10px}.pill{padding:2px 6px;font-size:10.5px}#pt th:nth-child(1),#pt td:nth-child(1){display:none}#pt .tx{display:none}}
@media(max-height:700px){.lg0 img:first-child{height:64px!important}.lg0 h2{font-size:18px}.lg0 .card{margin-top:14px;padding:12px}}
@media(max-height:640px){.hd{padding-bottom:30px}.gr{margin-top:6px}.mc{min-height:76px}nav a{padding:4px 0}}
@media(min-width:400px){body{font-size:15px}.mc b{font-size:14px}.mc div{font-size:12px}.br img.lg{height:54px}.br .t b{font-size:17px}}
/* ===== Loader nyamuk ===== */
.ld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:64px 0;color:#4338ca;text-align:center}
.ld-sky{position:relative;width:110px;height:110px}
.ld-sky:before{content:"";position:absolute;inset:18px;border:2px dashed #c7d2fe;border-radius:50%;animation:ld-spin 14s linear infinite reverse}
.ld-orbit{position:absolute;inset:0;animation:ld-spin 2.6s linear infinite}
.ld-mq{position:absolute;left:50%;top:50%;width:46px;height:30px;margin:-15px 0 0 -23px;transform:translateX(37px) rotate(90deg)}
.ld-bob{display:block;overflow:visible;animation:ld-bob .45s ease-in-out infinite alternate}
.ld-wing{animation:ld-flap .12s ease-in-out infinite alternate}
.ld-w1{transform-origin:36px 14px}.ld-w2{transform-origin:33px 14px;animation-delay:-.06s}
.ld-t{font-weight:600;font-size:13.5px;letter-spacing:.2px}
.ld-dots i{font-style:normal;animation:ld-dot 1.2s infinite;opacity:.2}.ld-dots i:nth-child(2){animation-delay:.2s}.ld-dots i:nth-child(3){animation-delay:.4s}
.ld.mini{padding:14px 0;flex-direction:row;gap:8px}.ld.mini .ld-sky{transform:scale(.5);margin:-28px}
@keyframes ld-spin{to{transform:rotate(360deg)}}
@keyframes ld-bob{from{transform:translateY(-3px)}to{transform:translateY(3px)}}
@keyframes ld-flap{from{transform:rotate(-6deg) scaleY(1)}to{transform:rotate(-34deg) scaleY(.55)}}
@keyframes ld-dot{0%,80%,100%{opacity:.2}40%{opacity:1}}
@media(prefers-reduced-motion:reduce){.ld-orbit{animation-duration:7s}.ld-wing{animation-duration:.5s}.ld-bob{animation-duration:1.2s}}

/* Login: ilustrasi bawah menyatu dengan latar, tanpa batas gambar yang keras */
.lg0 .login-bottom-art{
  display:block;
  width:100%;
  height:clamp(132px, 25vh, 220px);
  object-fit:cover;
  object-position:center bottom;
  margin-top:auto;
  flex:none;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,.18) 12%,#000 34%);
  mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,.18) 12%,#000 34%);
}
.lg0 .login-footer{
  width:100%;
  flex:none;
  padding:8px 10px calc(8px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,#4f46e5,#4338ca);
  color:#fff;
  font-size:12px;
  line-height:1.35;
}
@media (max-height:650px){
  .lg0 .login-bottom-art{height:clamp(92px,20vh,145px)}
  .lg0 .card{margin-top:14px;padding:13px}
}