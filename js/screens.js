/* screens.js — screen registry for «مع مزارع النخيل في البحرين» (path 3, owned by ENGINE+VIEWER agent).
 * Each screen file js/s<n>.js sets:  window.SCREENS[n] = { mount(root, api), unmount() }
 * Load order: js/engine.js -> js/viewer360.js -> js/screens.js -> js/stations.js -> js/s0.js … js/s6.js
 * Steps follow the path-3 step table (problem-based learning, guided 360° tour, 10 min).
 */
(function () {
  'use strict';
  window.SCREENS = window.SCREENS || [];

  window.SCREEN_META = [
    { n: 0, station: 0, title: 'الترحيب',        file: 's0.js', voice: ['w00'] },
    { n: 1, station: 1, title: 'عرض المشكلة',    file: 's1.js', voice: ['w01', 'w02', 's1saved'] },
    /* v3: the tour teaches every row of the p17 table in 6 stations (js/stations.js) */
    { n: 2, station: 2, title: 'الجولة',          file: 's2.js', voice: ['w03', 's2turn', 'w04', 'w05', 'sx01', 'sx02', 'sx03', 'sx04', 'sx05', 'sx06', 'sx07', 'sx08', 'sx09', 'fr00', 'fr01', 'fr11', 'fr05', 'fr02', 'fr12', 'fr03', 'fr13', 'fr04', 'fr14', 'fr06', 'fr20', 'fr21', 'fr22', 'fr23', 'fr24', 'fr25', 'w06', 'of02', 'of03', 'of04', 'of05', 'of06', 'of07', 'of08', 'of09', 'nd00', 'nd01', 'nd02', 'nd03', 'nd04', 'nd05', 'nd06', 'nd07', 'nd08', 'nd09', 'w07', 'us01', 'us02', 'us03', 'us04', 'us05', 'us06', 'us07', 'us08', 'us09', 'w09', 'w10', 'st_next', 's2end', 's2fail'] },
    { n: 3, station: 3, title: 'جمع الأدلة',      file: 's3.js', voice: ['w08', 'w09', 'w10', 'w11', 's3k', 's3h', 's3r', 's3t', 's3g0', 's3g1', 's3g2', 's3g3'] },
    { n: 4, station: 4, title: 'اختيار الحل',     file: 's4.js', voice: ['w12', 'w09', 's4a', 's4c', 'w13', 's4n_match', 's4n_diff', 's4n_none'] },
    { n: 5, station: 5, title: 'الربط',           file: 's5.js', voice: ['pc01', 'pc02', 'pc03', 'pc04', 'pc05', 'w10', 'pc06', 'w14', 'pc08', 'w09', 'pc07'] },
    { n: 6, station: 0, title: 'النهاية',          file: 's6.js', voice: ['w15', 's6close'] }
  ];
})();
