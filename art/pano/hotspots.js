window.PANO_HOTSPOTS = {
 "image": "farm_360.jpg",
 "image_low": "farm_360_low.jpg",
 "width": 4096,
 "height": 2048,
 "projection": "equirectangular, full sphere (360 x 180), camera at eye height 1.2 m",
 "convention": "yaw in degrees, 0 = image centre = initial view, + = turn right (clockwise seen from above), range -180..180; pitch in degrees, + = up, 0 = horizon. u = 0.5 + yaw/360 (from left), v = 0.5 - pitch/180 (from top). Same yaw/pitch for the low image.",
 "initial_view": {
  "yaw": 0,
  "pitch": 14
 },
 "tap_order": [
  "female_palm",
  "male_palm",
  "fruit_bunch",
  "offshoots",
  "needs_water",
  "crafts"
 ],
 "hotspots": {
  "female_palm": {
   "yaw": 0.0,
   "pitch": 23.5,
   "u": 0.5,
   "v": 0.3694,
   "x_px": 2048,
   "y_px": 757,
   "dist_m": 6.82,
   "label_ar": "نخلة أنثى تحمل التمر",
   "voice": "w04"
  },
  "male_palm": {
   "yaw": 66.37,
   "pitch": 29.03,
   "u": 0.6844,
   "v": 0.3387,
   "x_px": 2803,
   "y_px": 694,
   "dist_m": 6.33,
   "label_ar": "نخلة ذكر لا تمر عليها",
   "voice": "w05",
   "station": "sex"
  },
  "fruit_bunch": {
   "yaw": 10.8,
   "pitch": 19.3,
   "u": 0.53,
   "v": 0.3928,
   "x_px": 2171,
   "y_px": 804,
   "dist_m": 7.05,
   "label_ar": "عذوق التمر على النخلة الأنثى",
   "voice": "fr00",
   "station": "fruit"
  },
  "offshoots": {
   "yaw": 130.2,
   "pitch": -8.5,
   "u": 0.8617,
   "v": 0.5472,
   "x_px": 3530,
   "y_px": 1121,
   "dist_m": 5.08,
   "label_ar": "فسائل عند قاعدة النخلة الأم",
   "voice": "w06",
   "station": "off"
  },
  "needs_water": {
   "yaw": -8.78,
   "pitch": -10.6,
   "u": 0.4756,
   "v": 0.5589,
   "x_px": 1948,
   "y_px": 1145,
   "dist_m": 6.2,
   "label_ar": "الساقية والحوض",
   "voice": "nd00",
   "station": "needs"
  },
  "crafts": {
   "yaw": -134.0,
   "pitch": -15.23,
   "u": 0.1278,
   "v": 0.5846,
   "x_px": 523,
   "y_px": 1197,
   "dist_m": 3.73,
   "label_ar": "فوائد النخلة",
   "voice": "w07",
   "station": "uses"
  }
 }
};
