/* أسهم تقليب شريط الكتب — بتظهر على الكمبيوتر (ماوس) بس */
.wrap { position: relative; }

.arrow {
  display: none; /* مخفي على الموبايل واللمس */
  position: absolute;
  top: 145px;
  transform: translateY(-50%);
  z-index: 5;
  width: 46px;
  height: 46px;
  padding: 0;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 50%;
  border: 1px solid #e6e2d8;
  background: #fff;
  box-shadow: 0 2px 8px rgba(36, 26, 22, .1);
  transition: box-shadow .15s, opacity .2s;
}
.arrow:hover { box-shadow: 0 3px 10px rgba(36, 26, 22, .16); }
.arrow:disabled { opacity: 0; pointer-events: none; }

.right { right: -12px; }
.left { left: -12px; }

.arrow svg { width: 18px; height: 18px; }
.arrow svg path { fill: #a8850c; stroke: #a8850c; }

/* الأسهم تظهر بس على الأجهزة اللي فيها ماوس */
@media (hover: hover) and (pointer: fine) {
  .arrow { display: flex; }
}
