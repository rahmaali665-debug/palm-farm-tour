/* engine.js — app shell for the guided 360° tour «مع مزارع النخيل في البحرين» (path 3).
 * Copied from sim_path2/js/engine.js (same guidance ring/arrow, captions, store, drag, ok/no,
 * redo button, progress dots) and adapted: w00–w15 voice lines, store namespace sim3:,
 * api.pano() = the 360° viewer (js/viewer360.js).
 * Owned by the ENGINE+VIEWER agent. No external libraries; works offline from the folder (file://).
 * Full API reference: ../ENGINE_API.md
 *
 * Screens use ONLY the api object passed to mount(root, api):
 *   say, guide, unguide, ok, no, store, next, goto, art, drag, pano  (+ small helpers: tap, on,
 *   wait, timeout, interval, num, h, complete, restart, back, alive, index, meta)
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. Voice lines (code -> caption text), verbatim from audio/lines.json
   *    (Gigi, MSA with diacritics). audio/<code>.mp3 is played with each.
   * ------------------------------------------------------------------ */
  /* All 96 lines of audio/voice_script.json (field "caption", fully vowelled): the 86 lines of
   * 16 Dec 2026 + 10 added on 17 Dec (audio/CHANGED.txt). The caption bar shows them through light()
   * (no heavy tashkeel); the recordings are made from the "tts" field. Keep both files in step. */
  var VOICE = {
    "w00": "مَرْحَبًا بِكَ يَا صَدِيقِي فِي مَزْرَعَةِ النَّخِيلِ فِي الْبَحْرَيْنِ! هَيَّا نُسَاعِدُ الْمُزَارِعَ مَعًا.",
    "w01": "يُرِيدُ الْمُزَارِعُ فِي الْبَحْرَيْنِ أَنْ يَزْرَعَ نَخِيلًا جَدِيدًا يَحْمِلُ التَّمْرَ. أَيُّ نَخْلَةٍ يَأْخُذُ مِنْهَا الْفَسَائِلَ؟ وَمَتَى يَقْطِفُ الرُّطَبَ؟",
    "w02": "فَكِّرْ قَلِيلًا، ثُمَّ اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ فَوْقَ الْفَرْضِيَّةِ الَّتِي تُرَجِّحُهَا. سَتَتَحَقَّقُ مِنْهَا بَعْدَ الْجَوْلَةِ.",
    "s1saved": "حَفِظْتُ فَرْضِيَّتَكَ. سَتَتَحَقَّقُ مِنْهَا بَعْدَ الْجَوْلَةِ.",
    "w03": "الْآنَ نَبْدَأُ الْجَوْلَةَ فِي الْمَزْرَعَةِ. أَدِرِ الْمَشْهَدَ بِإِصْبَعِكَ، وَاضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ؛ فِي كُلِّ دَائِرَةٍ شَيْءٌ جَدِيدٌ نَتَعَلَّمُهُ.",
    "s2turn": "اضْغَطْ عَلَى السَّهْمِ الْمُضِيءِ، أَوْ أَدِرِ الْمَشْهَدَ بِإِصْبَعِكَ.",
    "w04": "هَذِهِ نَخْلَةٌ أُنْثَى. انْظُرْ إِلَى عُذُوقِ التَّمْرِ الْمُتَدَلِّيَةِ تَحْتَ سَعَفِهَا. النَّخْلَةُ الْأُنْثَى تَحْمِلُ التَّمْرَ.",
    "w05": "وَهَذِهِ نَخْلَةٌ ذَكَرٌ. انْظُرْ تَحْتَ سَعَفِهَا: لَا عُذُوقَ وَلَا تَمْرَ. النَّخْلَةُ الذَّكَرُ لَا تَحْمِلُ تَمْرًا.",
    "sx01": "الْجِذْعُ يُشْبِهُ الْجِذْعَ، وَالسَّعَفُ يُشْبِهُ السَّعَفَ. فَكَيْفَ يَعْرِفُ الْمُزَارِعُ النَّخْلَةَ الذَّكَرَ مِنَ النَّخْلَةِ الْأُنْثَى قَبْلَ الصَّيْفِ؟ هَيَّا نَعُودُ إِلَى الرَّبِيعِ.",
    "sx02": "فِي الرَّبِيعِ يَخْرُجُ بَيْنَ سَعَفِ النَّخْلَةِ غِلَافٌ بُنِّيٌّ يُسَمَّى الطَّلْعَ. اضْغَطْ عَلَى الطَّلْعِ الْمُضِيءِ فِي النَّخْلَةِ الْأُنْثَى لِيَنْفَتِحَ.",
    "sx03": "هَذَا طَلْعُ النَّخْلَةِ الْأُنْثَى: طَوِيلٌ نَحِيفٌ، وَشَمَارِيخُهُ، وَهِيَ عِيدَانُهُ الرَّفِيعَةُ، طَوِيلَةٌ مُتَبَاعِدَةٌ. اضْغَطْ عَلَى الطَّلْعِ الْمُضِيءِ فِي النَّخْلَةِ الذَّكَرِ.",
    "sx04": "وَهَذَا طَلْعُ النَّخْلَةِ الذَّكَرِ: قَصِيرٌ عَرِيضٌ، وَشَمَارِيخُهُ قَصِيرَةٌ مُتَزَاحِمَةٌ.",
    "sx05": "تَذَكَّرْ: طَلْعُ الْأُنْثَى طَوِيلٌ نَحِيفٌ، وَطَلْعُ الذَّكَرِ قَصِيرٌ عَرِيضٌ. وَفِي الصَّيْفِ تَحْمِلُ الْأُنْثَى التَّمْرَ، وَلَا يَحْمِلُ الذَّكَرُ تَمْرًا. اضْغَطْ عَلَى زِرِّ «التَّالِي».",
    "sx06": "هَاتَانِ نَخْلَتَانِ أُخْرَيَانِ فِي الرَّبِيعِ. انْظُرْ إِلَى طَلْعِهِمَا، ثُمَّ اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ عِنْدَ جِذْعِ النَّخْلَةِ الْأُنْثَى.",
    "sx07": "أَحْسَنْتَ! طَلْعُهَا طَوِيلٌ نَحِيفٌ، فَهِيَ نَخْلَةٌ أُنْثَى. انْظُرْ: جَاءَ الصَّيْفُ، فَحَمَلَتِ النَّخْلَةُ الْأُنْثَى عُذُوقَ التَّمْرِ، وَلَمْ تَحْمِلِ النَّخْلَةُ الذَّكَرُ تَمْرًا.",
    "sx08": "انْظُرْ إِلَى طَلْعِ هَذِهِ النَّخْلَةِ: قَصِيرٌ عَرِيضٌ، فَهِيَ نَخْلَةٌ ذَكَرٌ. حَاوِلْ مَرَّةً أُخْرَى.",
    "sx09": "انْظُرْ إِلَى الطَّلْعِ الطَّوِيلِ النَّحِيفِ، ثُمَّ اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ عِنْدَ جِذْعِ نَخْلَتِهِ.",
    "fr0t": "فِي الرَّبِيعِ يَخْرُجُ الطَّلْعُ مِنَ النَّخْلَةِ الْأُنْثَى، وَفِيهِ أَزْهَارُهَا.",
    "fr0u": "يَنْقُلُ الْمُزَارِعُ حُبُوبَ اللَّقَاحِ مِنْ طَلْعِ النَّخْلَةِ الذَّكَرِ إِلَى أَزْهَارِ النَّخْلَةِ الْأُنْثَى، وَهَذَا هُوَ التَّلْقِيحُ.",
    "fr0v": "بَعْدَ التَّلْقِيحِ تَبْدَأُ الثِّمَارُ الصَّغِيرَةُ فِي الظُّهُورِ.",
    "fr00": "هَذِهِ عُذُوقُ التَّمْرِ عَلَى النَّخْلَةِ الْأُنْثَى. ثَمَرَةُ النَّخْلَةِ تَتَغَيَّرُ مِنْ شَهْرٍ إِلَى شَهْرٍ: يَتَغَيَّرُ لَوْنُهَا وَحَجْمُهَا وَمَلْمَسُهَا. اضْغَطْ عَلَى زِرِّ الرَّبِيعِ الْمُضِيءِ.",
    "fr01": "هَذَا الْخَلَالُ، أَوَّلُ مَرْحَلَةٍ نَرَاهَا. يَظْهَرُ فِي الرَّبِيعِ. لَوْنُهُ أَخْضَرُ، وَحَبَّتُهُ صَغِيرَةٌ صُلْبَةٌ، وَطَعْمُهُ مُرٌّ؛ فَلَا نَأْكُلُهُ. اضْغَطْ عَلَى الْحَبَّةِ الْمُضِيئَةِ لِتَعْرِفَ مَلْمَسَهَا.",
    "fr11": "لَمْ تَلِنْ أَبَدًا؛ الْخَلَالُ صُلْبٌ.",
    "fr05": "اضْغَطْ عَلَى زِرِّ الْمَوْسِمِ الْمُضِيءِ التَّالِي.",
    "fr02": "هَذَا الْبُسْرُ، الْمَرْحَلَةُ الثَّانِيَةُ. يَظْهَرُ فِي أَوَّلِ الصَّيْفِ. كَبُرَتِ الْحَبَّةُ، وَصَارَ لَوْنُهَا أَصْفَرَ أَوْ أَحْمَرَ، وَطَعْمُهَا حُلْوٌ قَلِيلًا. اضْغَطْ عَلَى الْحَبَّةِ الْمُضِيئَةِ لِتَعْرِفَ مَلْمَسَهَا.",
    "fr12": "انْكَسَرَتْ بِصَوْتٍ؛ الْبُسْرُ مُقَرْمِشٌ.",
    "fr03": "هَذَا الرُّطَبُ، الْمَرْحَلَةُ الثَّالِثَةُ. يَظْهَرُ فِي وَسَطِ الصَّيْفِ الْحَارِّ، مِنْ آخِرِ يُونْيُو إِلَى أُغُسْطُسَ. تَلِينُ الْحَبَّةُ مِنْ طَرَفِهَا، وَيَصِيرُ طَرَفُهَا بُنِّيًّا لَامِعًا. فِي هَذِهِ الْمَرْحَلَةِ يَقْطِفُ الْمُزَارِعُ الرُّطَبَ. اضْغَطْ عَلَى الْحَبَّةِ الْمُضِيئَةِ لِتَعْرِفَ مَلْمَسَهَا.",
    "fr13": "لَانَتْ بِسُهُولَةٍ؛ الرُّطَبُ طَرِيٌّ حُلْوٌ جِدًّا. انْظُرْ: يَقْطِفُ الْمُزَارِعُ الرُّطَبَ الطَّرِيَّ، وَيَتْرُكُ الْبُسْرَ عَلَى الْعِذْقِ حَتَّى يَصِيرَ رُطَبًا.",
    "fr04": "هَذَا التَّمْرُ، آخِرُ مَرْحَلَةٍ. يَظْهَرُ فِي آخِرِ الصَّيْفِ. صَارَتِ الْحَبَّةُ كُلُّهَا بُنِّيَّةً دَاكِنَةً مُجَعَّدَةً، وَفِيهَا مَاءٌ قَلِيلٌ؛ لِذَلِكَ نَحْفَظُهَا مُدَّةً طَوِيلَةً. اضْغَطْ عَلَى الْحَبَّةِ الْمُضِيئَةِ لِتَعْرِفَ مَلْمَسَهَا.",
    "fr14": "لَانَتْ قَلِيلًا، وَانْثَنَتْ تَجَاعِيدُهَا؛ التَّمْرُ جَافٌّ مُجَعَّدٌ.",
    "fr06": "أَحْسَنْتَ! تَمُرُّ ثَمَرَةُ النَّخْلَةِ بِأَرْبَعِ مَرَاحِلَ نَرَاهَا: الْخَلَالُ الْأَخْضَرُ الصُّلْبُ فِي الرَّبِيعِ، ثُمَّ الْبُسْرُ الْأَصْفَرُ أَوِ الْأَحْمَرُ الْمُقَرْمِشُ فِي أَوَّلِ الصَّيْفِ، ثُمَّ الرُّطَبُ الطَّرِيُّ فِي وَسَطِ الصَّيْفِ، ثُمَّ التَّمْرُ الْبُنِّيُّ الْمُجَعَّدُ فِي آخِرِ الصَّيْفِ.",
    "fr20": "وَالْآنَ نَتَأَكَّدُ مِمَّا تَعَلَّمْتَ: اسْمَعِ الْوَصْفَ، ثُمَّ اضْغَطْ عَلَى الصُّورَةِ الصَّحِيحَةِ.",
    "fr21": "اضْغَطْ عَلَى الصُّورَةِ الَّتِي فِيهَا ثَمَرَةٌ خَضْرَاءُ صَغِيرَةٌ صُلْبَةٌ.",
    "fr22": "اضْغَطْ عَلَى الصُّورَةِ الَّتِي فِيهَا ثَمَرَةٌ صَفْرَاءُ مُقَرْمِشَةٌ.",
    "fr23": "اضْغَطْ عَلَى الصُّورَةِ الَّتِي تَلِينُ فِيهَا الثَّمَرَةُ مِنْ طَرَفِهَا، فَيَقْطِفُهَا الْمُزَارِعُ.",
    "fr24": "اضْغَطْ عَلَى الصُّورَةِ الَّتِي فِيهَا ثَمَرَةٌ بُنِّيَّةٌ دَاكِنَةٌ مُجَعَّدَةٌ.",
    "fr25": "الصُّورَةُ الصَّحِيحَةُ تُضِيءُ الْآنَ. اضْغَطْ عَلَى الصُّورَةِ الْمُضِيئَةِ.",
    "w06": "انْظُرْ إِلَى أَسْفَلِ جِذْعِ النَّخْلَةِ الْأُمِّ. هَذِهِ نَخَلَاتٌ صَغِيرَةٌ تَنْمُو مُتَّصِلَةً بِهَا، اسْمُهَا الْفَسَائِلُ. اضْغَطْ عَلَى عُذُوقِ التَّمْرِ فِي أَعْلَى النَّخْلَةِ الْأُمِّ.",
    "of02": "النَّخْلَةُ الْأُمُّ تَحْمِلُ التَّمْرَ، فَهِيَ نَخْلَةٌ أُنْثَى. اضْغَطْ عَلَى الْفَسِيلَةِ الْمُضِيئَةِ لِيَفْصِلَهَا الْمُزَارِعُ عَنْ أُمِّهَا.",
    "of03": "يَفْصِلُ الْمُزَارِعُ الْفَسِيلَةَ عَنْ أُمِّهَا بِالْعَتَلَةِ، وَمَعَهَا جُذُورُهَا. اضْغَطْ عَلَى الْحُفْرَةِ الْمُضِيئَةِ لِيَزْرَعَ الْمُزَارِعُ الْفَسِيلَةَ فِيهَا.",
    "of04": "زَرَعَ الْمُزَارِعُ الْفَسِيلَةَ فِي الْحُفْرَةِ، وَرَدَّ الرَّمْلَ حَوْلَهَا. اضْغَطْ عَلَى الْمَاءِ الْمُضِيءِ لِيَسْقِيَ الْمُزَارِعُ الْفَسِيلَةَ.",
    "of05": "تَكْبَرُ الْفَسِيلَةُ سَنَةً بَعْدَ سَنَةٍ، وَتَصِيرُ نَخْلَةً مِثْلَ أُمِّهَا. فَسِيلَةُ النَّخْلَةِ الْأُنْثَى تَصِيرُ نَخْلَةً أُنْثَى تَحْمِلُ التَّمْرَ.",
    "of06": "وَإِذَا زَرَعَ الْمُزَارِعُ نَوَاةَ تَمْرٍ، فَلَا يَعْرِفُ: هَلْ تَصِيرُ نَخْلَةً ذَكَرًا أَمْ نَخْلَةً أُنْثَى؟ لِذَلِكَ يَزْرَعُ الْمُزَارِعُ الْفَسَائِلَ.",
    "of07": "إِذَا زَرَعَ الْمُزَارِعُ فَسِيلَةً مِنْ هَذِهِ النَّخْلَةِ الْأُنْثَى، فَمَاذَا تَصِيرُ؟ اضْغَطْ عَلَى الصُّورَةِ الصَّحِيحَةِ.",
    "of08": "أَحْسَنْتَ! الْفَسِيلَةُ تَصِيرُ نَخْلَةً مِثْلَ أُمِّهَا.",
    "of09": "لَيْسَ هَذَا. الْفَسِيلَةُ تُشْبِهُ أُمَّهَا، وَأُمُّهَا تَحْمِلُ التَّمْرَ. اضْغَطْ عَلَى الصُّورَةِ الْأُخْرَى.",
    "nd00": "هَذِهِ سَاقِيَةُ الْمَاءِ فِي الْمَزْرَعَةِ. مَاذَا تَحْتَاجُ النَّخْلَةُ لِتَنْمُوَ فِي الْبَحْرَيْنِ؟ اضْغَطْ عَلَى الشَّمْسِ الْمُضِيئَةِ.",
    "nd01": "تَحْتَاجُ النَّخْلَةُ إِلَى ضَوْءِ الشَّمْسِ الْقَوِيِّ وَالْحَرِّ؛ فَحَرُّ الصَّيْفِ يُنْضِجُ ثِمَارَهَا. وَهِيَ تَتَحَمَّلُ الْحَرَّ الشَّدِيدَ وَالْهَوَاءَ الْجَافَّ. اضْغَطْ عَلَى السَّاقِيَةِ الْمُضِيئَةِ.",
    "nd02": "يَجْرِي الْمَاءُ فِي السَّاقِيَةِ إِلَى حَوْضٍ حَوْلَ جِذْعِ النَّخْلَةِ. النَّخْلَةُ تَحْتَاجُ إِلَى مَاءٍ كَثِيرٍ؛ فَلَا تُعْطِي تَمْرًا جَيِّدًا بِلَا سَقْيٍ. اضْغَطْ عَلَى الْحَوْضِ الْمُضِيءِ لِتَرَى مَا تَحْتَ التُّرْبَةِ.",
    "nd03": "تَحْتَ الْحَوْضِ تُرْبَةٌ رَمْلِيَّةٌ، وَفِيهَا جُذُورٌ كَثِيرَةٌ رَفِيعَةٌ تَمْتَصُّ الْمَاءَ وَالْأَمْلَاحَ الذَّائِبَةَ فِيهِ. وَتَتَحَمَّلُ النَّخْلَةُ مُلُوحَةَ التُّرْبَةِ أَكْثَرَ مِنْ أَشْجَارِ الْفَاكِهَةِ الْأُخْرَى.",
    "nd04": "إِذَنْ تَحْتَاجُ النَّخْلَةُ إِلَى الشَّمْسِ وَالْحَرِّ، وَإِلَى مَاءٍ كَثِيرٍ يَصِلُ إِلَى جُذُورِهَا، وَتَنْمُو فِي التُّرْبَةِ الرَّمْلِيَّةِ.",
    "nd05": "سَاعِدِ الْمُزَارِعَ: أَيْنَ يَزْرَعُ الْفَسِيلَةَ الْجَدِيدَةَ؟ اضْغَطْ عَلَى صُورَةِ الْمَكَانِ الْمُنَاسِبِ.",
    "nd09": "تَذَكَّرْ: تَحْتَاجُ الْفَسِيلَةُ إِلَى الشَّمْسِ وَإِلَى مَاءٍ قَرِيبٍ. اضْغَطْ عَلَى الصُّورَةِ الْمُضِيئَةِ.",
    "nd06": "أَحْسَنْتَ! هُنَا شَمْسٌ، وَمَاءٌ يَصِلُ إِلَى الْحَوْضِ؛ فَيَسْقِي الْمُزَارِعُ الْفَسِيلَةَ كُلَّ يَوْمٍ فِي صَيْفِهَا الْأَوَّلِ.",
    "nd07": "هَذَا الْمَكَانُ مُظْلِمٌ، وَالنَّخْلَةُ تَحْتَاجُ إِلَى ضَوْءِ الشَّمْسِ. حَاوِلْ مَرَّةً أُخْرَى.",
    "nd08": "هَذَا الْمَكَانُ بَعِيدٌ عَنِ الْمَاءِ، وَالْفَسِيلَةُ تَحْتَاجُ إِلَى مَاءٍ كَثِيرٍ. حَاوِلْ مَرَّةً أُخْرَى.",
    "w07": "هَذَا رُكْنُ مَا نَصْنَعُهُ مِنَ النَّخْلَةِ. اضْغَطْ عَلَى سَلَّةِ التَّمْرِ الْمُضِيئَةِ.",
    "us01": "يَأْكُلُ النَّاسُ ثَمَرَ النَّخْلَةِ: الرُّطَبَ وَالتَّمْرَ. اضْغَطْ عَلَى السَّعَفَةِ الْخَضْرَاءِ الْمُضِيئَةِ.",
    "us02": "هَذِهِ سَعَفَةٌ مِنَ النَّخْلَةِ. عُودُهَا الطَّوِيلُ اسْمُهُ الْجَرِيدُ، وَأَوْرَاقُهَا الصَّغِيرَةُ اسْمُهَا الْخُوصُ. اضْغَطْ عَلَى الْخُوصِ الْمُضِيءِ.",
    "us03": "يُجَفِّفُ النَّاسُ الْخُوصَ، ثُمَّ يَضْفِرُونَهُ شَرِيطًا طَوِيلًا، ثُمَّ يَخِيطُونَ الشَّرِيطَ؛ فَيَصِيرُ سَلَّةً وَحَصِيرًا. اضْغَطْ عَلَى الْعَرِيشِ الْمُضِيءِ.",
    "us04": "هَذَا عَرِيشٌ صَنَعَهُ الْمُزَارِعُ مِنَ الْجَرِيدِ. وَقَدِيمًا بَنَى النَّاسُ فِي الْبَحْرَيْنِ بُيُوتًا مِنْ جَرِيدِ النَّخْلِ وَسَعَفِهِ.",
    "us05": "مِنْ أَيِّ جُزْءٍ مِنَ النَّخْلَةِ جَاءَ هَذَا؟ اضْغَطْ عَلَى صُورَةِ الْجُزْءِ الصَّحِيحِ.",
    "us06": "تَذَكَّرْ: التَّمْرُ ثَمَرُ النَّخْلَةِ.",
    "us07": "تَذَكَّرْ: يَضْفِرُ النَّاسُ الْخُوصَ فَيَصِيرُ سَلَّةً.",
    "us08": "تَذَكَّرْ: الْعَرِيشُ مِنَ الْجَرِيدِ الطَّوِيلِ.",
    "us09": "النَّخْلَةُ نَبَاتٌ مُفِيدٌ جِدًّا: نَأْكُلُ ثَمَرَهَا، وَنَصْنَعُ مِنْ خُوصِهَا وَجَرِيدِهَا أَشْيَاءَ كَثِيرَةً؛ لِذَلِكَ يُرِيدُ الْمُزَارِعُ نَخِيلًا جَدِيدًا.",
    "st_next": "اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ التَّالِيَةِ.",
    "st_first": "اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ.",
    "s2end": "أَحْسَنْتَ! جَمَعْتَ الْأَدِلَّةَ السِّتَّةَ. اضْغَطْ عَلَى زِرِّ «التَّالِي».",
    "s2fail": "لَمْ تُفْتَحِ الْجَوْلَةُ. اضْغَطْ عَلَى زِرِّ «أَعِدِ الْخُطْوَةَ».",
    "w08": "أَحْسَنْتَ، جَمَعْتَ الْأَدِلَّةَ كُلَّهَا. تَذَكَّرْ مَا رَأَيْتَهُ عَلَى الْعِذْقِ، وَرَتِّبْ صُوَرَ مَرَاحِلِ ثَمَرَةِ النَّخْلَةِ: اسْحَبْ كُلَّ صُورَةٍ إِلَى الْخَانَةِ الْمُضِيئَةِ، مِنْ أَوَّلِ مَرْحَلَةٍ إِلَى آخِرِ مَرْحَلَةٍ.",
    "w09": "أَحْسَنْتَ، إِجَابَتُكَ صَحِيحَةٌ.",
    "w10": "حَاوِلْ مَرَّةً أُخْرَى.",
    "w11": "تَذَكَّرْ: أَوَّلًا الْخَلَالُ الْأَخْضَرُ فِي الرَّبِيعِ، ثُمَّ الْبُسْرُ الْأَصْفَرُ أَوِ الْأَحْمَرُ، ثُمَّ الرُّطَبُ الطَّرِيُّ فِي وَسَطِ الصَّيْفِ، وَآخِرُهَا التَّمْرُ.",
    "s3k": "الْخَلَالُ الْأَخْضَرُ الصُّلْبُ أَوَّلُ مَرْحَلَةٍ نَرَاهَا.",
    "s3h": "الْبُسْرُ الْمُقَرْمِشُ يَأْتِي بَعْدَ الْخَلَالِ، وَقَبْلَ الرُّطَبِ.",
    "s3r": "الرُّطَبُ الطَّرِيُّ يَأْتِي بَعْدَ الْبُسْرِ الْمُقَرْمِشِ.",
    "s3t": "التَّمْرُ الْمُجَعَّدُ آخِرُ مَرْحَلَةٍ.",
    "s3g0": "اسْحَبْ صُورَةَ الْخَلَالِ إِلَى الْخَانَةِ الْمُضِيئَةِ.",
    "s3g1": "اسْحَبْ صُورَةَ الْبُسْرِ إِلَى الْخَانَةِ الْمُضِيئَةِ.",
    "s3g2": "اسْحَبْ صُورَةَ الرُّطَبِ إِلَى الْخَانَةِ الْمُضِيئَةِ.",
    "s3g3": "اسْحَبْ صُورَةَ التَّمْرِ إِلَى الْخَانَةِ الْمُضِيئَةِ.",
    "w12": "الْآنَ اخْتَرِ الْحَلَّ الْمُنَاسِبَ لِلْمُزَارِعِ. اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ فَوْقَ الْحَلِّ الَّذِي تَرَاهُ صَحِيحًا، ثُمَّ قَارِنْهُ بِفَرْضِيَّتِكَ.",
    "s4a": "النَّخْلَةُ الذَّكَرُ لَا تَحْمِلُ تَمْرًا، وَفَسِيلَتُهَا تَصِيرُ نَخْلَةً ذَكَرًا. وَالرُّطَبُ لَا يَأْتِي قَبْلَ الْبُسْرِ. حَاوِلْ مَرَّةً أُخْرَى.",
    "s4c": "إِذَا زَرَعَ الْمُزَارِعُ نَوَاةً، فَلَا يَعْرِفُ: هَلْ تَصِيرُ ذَكَرًا أَمْ أُنْثَى؟ وَالْخَلَالُ مُرٌّ لَا يُؤْكَلُ. حَاوِلْ مَرَّةً أُخْرَى.",
    "s4n_match": "فَرْضِيَّتُكَ تُطَابِقُ الْحَلَّ، وَالْأَدِلَّةُ تُؤَكِّدُهَا. اضْغَطْ عَلَى زِرِّ «التَّالِي».",
    "s4n_diff": "فَرْضِيَّتُكَ تَخْتَلِفُ عَنِ الْحَلِّ، وَالْأَدِلَّةُ دَلَّتْكَ عَلَى الْحَلِّ الصَّحِيحِ. اضْغَطْ عَلَى زِرِّ «التَّالِي».",
    "s4n_none": "هَذَا هُوَ الْحَلُّ الصَّحِيحُ. اضْغَطْ عَلَى زِرِّ «التَّالِي».",
    "w13": "فَكِّرْ مَرَّةً أُخْرَى: الْفَسِيلَةُ تَصِيرُ نَخْلَةً مِثْلَ أُمِّهَا، فَمِنْ أَيِّ نَخْلَةٍ يَأْخُذُهَا الْمُزَارِعُ؟ وَتَذَكَّرْ: الرُّطَبُ يَأْتِي بَعْدَ الْبُسْرِ.",
    "pc01": "انْظُرْ: هَذِهِ تَمْرَةٌ مِنَ النَّخْلَةِ، وَهَذِهِ خَوْخَةٌ مِنْ شَجَرَةِ الْخَوْخِ. اضْغَطْ عَلَى التَّمْرَةِ الْمُضِيئَةِ لِنَرَى مَا فِي دَاخِلِهَا.",
    "pc02": "فِي دَاخِلِ التَّمْرَةِ نَوَاةٌ، وَالنَّوَاةُ بَذْرَةُ النَّخْلَةِ. اضْغَطْ عَلَى الْخَوْخَةِ الْمُضِيئَةِ.",
    "pc03": "فِي دَاخِلِ الْخَوْخَةِ نَوَاةٌ صُلْبَةٌ، وَفِي دَاخِلِهَا بَذْرَةُ الْخَوْخِ. إِذَنْ: النَّخْلَةُ وَشَجَرَةُ الْخَوْخِ تُكَوِّنَانِ ثِمَارًا فِيهَا بُذُورٌ.",
    "pc04": "وَلَكِنَّهُمَا تَخْتَلِفَانِ: النَّخْلَةُ تُعْطِي فَسَائِلَ عِنْدَ قَاعِدَةِ جِذْعِهَا، وَفِي النَّخِيلِ نَخْلَةٌ ذَكَرٌ وَنَخْلَةٌ أُنْثَى. أَمَّا شَجَرَةُ الْخَوْخِ فَلَا تُزْرَعُ مِنَ الْفَسَائِلِ، وَلَيْسَ فِيهَا شَجَرَةٌ ذَكَرٌ وَشَجَرَةٌ أُنْثَى.",
    "pc05": "اضْغَطْ عَلَى الدَّائِرَةِ الْمُضِيئَةِ فَوْقَ الشَّجَرَةِ الَّتِي تُعْطِي فَسَائِلَ.",
    "pc06": "انْظُرْ إِلَى أَسْفَلِ الْجِذْعِ: أَيْنَ النَّخَلَاتُ الصَّغِيرَةُ؟",
    "pc08": "وَالْآنَ: بِمَاذَا تَخْتَلِفُ النَّخْلَةُ عَنْ شَجَرَةِ الْخَوْخِ؟ اضْغَطْ عَلَى بِطَاقَةِ الِاخْتِلَافِ الصَّحِيحَةِ.",
    "w14": "بِمَاذَا تُشْبِهُ النَّخْلَةُ شَجَرَةَ الْخَوْخِ؟ وَبِمَاذَا تَخْتَلِفُ عَنْهَا؟ اضْغَطْ عَلَى بِطَاقَةِ الشَّبَهِ، ثُمَّ عَلَى بِطَاقَةِ الِاخْتِلَافِ.",
    "pc07": "النَّخْلَةُ وَشَجَرَةُ الْخَوْخِ تُكَوِّنَانِ ثِمَارًا فِيهَا بُذُورٌ، وَالنَّخْلَةُ تُعْطِي أَيْضًا فَسَائِلَ. اضْغَطْ عَلَى زِرِّ «التَّالِي».",
    "w15": "أَحْسَنْتَ يَا بَطَلُ! عَرَفْتَ أَنَّ النَّخْلَةَ الْأُنْثَى تَحْمِلُ التَّمْرَ، وَأَنَّ الْمُزَارِعَ يَأْخُذُ الْفَسَائِلَ مِنْهَا، وَيَزْرَعُهَا فِي الشَّمْسِ وَيَسْقِيهَا مَاءً كَثِيرًا، وَيَقْطِفُ الرُّطَبَ بَعْدَ الْبُسْرِ. ارْجِعْ إِلَى الْكِتَابِ، وَابْدَأْ تَقْيِيمَ الْمَسَارِ.",
    "s6close": "أَغْلِقْ هَذِهِ الصَّفْحَةَ، وَارْجِعْ إِلَى الْكِتَابِ."
  };
  /* Codes whose audio/<code>.mp3 matches the caption today. The other lines show their caption and
   * wait a reading delay (no file is requested, so no 404). When all 86 lines are recorded in one
   * voice, set window.SIM_CONFIG.recorded = 'all' (or list the codes). */
  var RECORDED_DEFAULT = ['w00', 'w01', 'w02', 'w09', 'w10', 'w12', 'w14'];

  var CFG = window.SIM_CONFIG || {};
  var AUDIO_DIR = CFG.audioDir || 'audio/';
  var ART_DIR = CFG.artDir || 'art/';
  var MUTE = !!CFG.mute;               // test harness: no audio files are requested
  var APP_TITLE = CFG.title || 'مع مزارع النخيل في البحرين';
  var STORE_NS = 'sim3:';
  var STATIONS = [1, 2, 3, 4, 5];
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  /* On-screen text carries no heavy tashkeel: fatha, damma, kasra, sukun, dagger alef and the
   * damm/kasr tanwin are dropped; a word's own shadda and tanwin fath stay (as in the cards of steps 1 and 4).
   * The voice text (VOICE, audio/voice_script.json "tts") keeps its full tashkeel. */
  function light(t) {
    return String(t == null ? '' : t).replace(/[\u064C\u064D\u064E\u064F\u0650\u0652\u0670]/g, '')
      /* the shadda of a sun letter after «ال» goes too («النّخلة» -> «النخلة», as on the cards) */
      .replace(/((?:^|[^\u0621-\u064A\u0651])[\u0648\u0641\u0628\u0643\u0644]{0,2}(?:\u0627\u0644|\u0644\u0644))([\u062A\u062B\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646])\u0651/g, '$1$2');
  }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function isEl(x) { return x && x.nodeType === 1; }
  function toList(x) {
    if (!x) return [];
    if (typeof x === 'function') x = x();
    if (isEl(x)) return [x];
    return Array.prototype.slice.call(x).filter(isEl);
  }
  function attached(el) { return isEl(el) && document.documentElement.contains(el); }
  /* reading delay when no recording plays: 0.11 s per letter (vowel marks not counted; the recorded
   * lines run at 0.104 s per letter), 1.6–22 s. SIM_CONFIG.readScale shortens it for automatic tests. */
  var READ_SCALE = +CFG.readScale || (/[?&]fast=1/.test(location.search) ? 0.06 : 1);
  function readMs(text) {
    var letters = String(text || '').replace(/[\u064B-\u0652\u0670\s«»،؛؟.!:,]/g, '').length;
    return Math.round(Math.min(22000, Math.max(1600, letters * 110)) * READ_SCALE);
  }
  var RECORDED = CFG.recorded === 'all' ? null : (Array.isArray(CFG.recorded) ? CFG.recorded : RECORDED_DEFAULT);
  function hasRecording(code) { return !RECORDED || RECORDED.indexOf(code) >= 0; }

  /* ------------------------------------------------------------------ *
   * 2. Base styles for engine-owned parts. Inserted FIRST in <head> and
   *    written with :where() (zero specificity) so css/style.css (UI agent)
   *    can restyle every class without !important.
   * ------------------------------------------------------------------ */
  var BASE_CSS = [
    ':where(html,body){margin:0;height:100%;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}',
    ':where(body){font-family:Calibri,"Segoe UI",Tahoma,sans-serif;background:#FFF8E7;color:#205B45}',
    ':where(#sim-app){position:fixed;inset:0;display:flex;flex-direction:column;direction:rtl}',
    ':where(#sim-top){flex:none;display:flex;align-items:center;gap:12px;padding:8px 14px;min-height:64px;box-sizing:border-box;background:linear-gradient(180deg,#4E9C5B,#205B45);color:#fff;border-bottom:3px solid #FFD166}',
    ':where(#sim-title){flex:1;font-size:26px;font-weight:700;line-height:1.15;text-shadow:0 2px 0 #123A2C;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
    ':where(#sim-dots){display:flex;gap:8px;align-items:center}',
    ':where(.sim-dot){width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:700;background:rgba(255,255,255,.22);color:#fff;border:2px solid rgba(255,255,255,.5);box-sizing:border-box;transition:all .3s}',
    ':where(.sim-dot.is-done){background:#6DBA5A;border-color:#fff}',
    ':where(.sim-dot.is-current){background:#FFD166;color:#5A3A05;border-color:#fff;transform:scale(1.18)}',
    ':where(#sim-redo){min-height:56px;min-width:56px;padding:0 18px;border:0;border-radius:28px;font:700 21px Calibri,"Segoe UI",sans-serif;color:#5A3A05;background:linear-gradient(180deg,#FFE08F,#E9A21A);box-shadow:0 4px 0 #C98A1B;cursor:pointer;display:flex;align-items:center;gap:8px}',
    ':where(#sim-redo[hidden]){display:none}',
    ':where(#sim-stage){position:relative;flex:1;overflow:hidden;min-height:0}',
    ':where(.sim-screen){position:absolute;inset:0;box-sizing:border-box;transition:opacity .35s ease,transform .35s ease}',
    ':where(.sim-screen.sim-enter){opacity:0;transform:translateX(-40px)}',
    ':where(.sim-screen.sim-leave){opacity:0;transform:translateX(40px);pointer-events:none}',
    ':where(#sim-caption){flex:none;display:flex;align-items:center;gap:12px;min-height:84px;padding:8px 14px;box-sizing:border-box;background:#FFFDF6;border-top:3px solid #205B45}',
    ':where(#sim-caption-avatar){width:64px;height:64px;object-fit:contain;flex:none}',
    ':where(#sim-caption-text){flex:1;font-size:24px;font-weight:700;line-height:1.35;color:#205B45}',
    ':where(#sim-say-again){flex:none;width:60px;height:60px;border-radius:50%;border:0;background:linear-gradient(180deg,#4E9C5B,#205B45);box-shadow:0 4px 0 #163F30;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    ':where(#sim-caption.is-speaking #sim-say-again){animation:sim-speak 1s ease-in-out infinite}',
    /* guidance */
    ':where(#sim-guide-layer){position:fixed;inset:0;pointer-events:none;z-index:9000}',
    ':where(.sim-ring){position:fixed;box-sizing:border-box;border:5px solid #FFD166;border-radius:24px;box-shadow:0 0 0 4px rgba(255,209,102,.35),0 0 26px 8px rgba(255,209,102,.85);animation:sim-pulse 1.2s ease-in-out infinite}',
    ':where(.sim-arrow){position:fixed;width:60px;height:70px;margin-left:-30px}',
    ':where(.sim-arrow svg){width:100%;height:100%;display:block;animation:sim-bounce .8s ease-in-out infinite;filter:drop-shadow(0 4px 4px rgba(10,40,25,.35))}',
    ':where(.sim-arrow.is-up svg){transform:rotate(180deg);animation-name:sim-bounce-up}',
    ':where(.sim-guiding .sim-dim){opacity:.38;filter:grayscale(.65);pointer-events:none;transition:opacity .25s,filter .25s}',
    ':where(.sim-guided){position:relative;z-index:5}',
    ':where(.sim-path-hint){position:fixed;width:64px;height:64px;margin:-12px 0 0 -12px;animation:sim-path 2s ease-in-out infinite}',
    ':where(.sim-path-hint img){width:100%;height:100%;display:block;filter:drop-shadow(0 4px 6px rgba(10,40,25,.45))}',
    /* feedback */
    ':where(.sim-ok){outline:5px solid #3FA34D;outline-offset:3px;box-shadow:0 0 22px 6px rgba(63,163,77,.55)}',
    ':where(.sim-no){outline:5px solid #D64545;outline-offset:3px;animation:sim-shake .45s ease}',
    ':where(.sim-badge){position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 34px/1 Calibri,sans-serif;color:#fff;border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.3);animation:sim-pop .9s ease forwards}',
    ':where(.sim-badge.is-ok){background:#3FA34D}',
    ':where(.sim-badge.is-no){background:#D64545}',
    /* drag */
    ':where([data-drag]){touch-action:none;cursor:grab}',
    ':where(.sim-dragging){z-index:50;cursor:grabbing;transition:none !important;filter:drop-shadow(0 12px 14px rgba(10,40,25,.35))}',
    ':where(.sim-snapback){transition:translate .35s cubic-bezier(.3,1.4,.6,1) !important}',
    ':where(.sim-drop-hover){outline:4px dashed #FFD166;outline-offset:4px}',
    /* fallback screen (when a js/s<n>.js file is missing) */
    ':where(.sim-fallback){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;height:100%;font-size:30px;font-weight:700}',
    ':where(.sim-btn){min-height:64px;min-width:160px;padding:0 30px;border:0;border-radius:32px;font:700 28px Calibri,"Segoe UI",sans-serif;color:#5A3A05;background:linear-gradient(180deg,#FFE08F,#E9A21A);box-shadow:0 5px 0 #C98A1B;cursor:pointer}',
    '@keyframes sim-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.07);opacity:.7}}',
    '@keyframes sim-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(14px)}}',
    '@keyframes sim-bounce-up{0%,100%{transform:rotate(180deg) translateY(0)}50%{transform:rotate(180deg) translateY(14px)}}',
    '@keyframes sim-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-7px)}80%{transform:translateX(7px)}}',
    '@keyframes sim-pop{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.15);opacity:1}70%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}',
    '@keyframes sim-path{0%{transform:translate(0,0);opacity:0}12%{opacity:1}70%{transform:translate(var(--dx),var(--dy));opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}',
    '@keyframes sim-speak{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}'
  ].join('\n');

  function injectBaseCss() {
    if (document.getElementById('sim-engine-base')) return;
    var st = document.createElement('style');
    st.id = 'sim-engine-base';
    st.textContent = BASE_CSS;
    var head = document.head || document.documentElement;
    head.insertBefore(st, head.firstChild);
  }

  var ARROW_SVG = '<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M18 4h24v30h14L30 66 4 34h14z" fill="#FFD166" stroke="#205B45" stroke-width="4" stroke-linejoin="round"/><path d="M23 9h6v26h-6z" fill="#FFF3C4" opacity=".8"/></svg>';
  var SPEAKER_SVG = '<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#fff"/><path d="M22 10a8 8 0 0 1 0 12M25 6a13 13 0 0 1 0 20" stroke="#FFD166" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  /* caption avatar when art/ui/guide.png is missing: a round palm badge (no person, no face) */
  var AVATAR_SVG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="b" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF3C4"/><stop offset="1" stop-color="#FFD166"/></radialGradient></defs><circle cx="60" cy="60" r="55" fill="url(#b)" stroke="#fff" stroke-width="5"/><circle cx="60" cy="60" r="55" fill="none" stroke="#4E9C5B" stroke-width="3"/><path d="M58 100c2-18 2-34 0-50" stroke="#8C5A2C" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M58 52c-10-12-24-14-34-8 12 0 22 4 34 8zM58 52c-4-14-14-24-26-26 8 6 16 14 26 26zM58 52c2-14 10-24 22-28-6 8-14 16-22 28zM58 52c10-10 24-12 34-6-12 0-22 2-34 6zM58 52c-14-2-26 4-32 14 10-6 20-10 32-14zM58 52c14-2 26 4 32 14-10-6-20-10-32-14z" fill="#4FAE3B" stroke="#2B6E3E" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="60" r="4.5" fill="#C9821E"/><circle cx="58" cy="63" r="4.5" fill="#E9A21A"/><circle cx="66" cy="60" r="4.5" fill="#C9821E"/></svg>');
  var REDO_SVG = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M6 16a10 10 0 1 0 3-7" stroke="#5A3A05" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M4 4v8h8" stroke="#5A3A05" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ------------------------------------------------------------------ *
   * 3. Store (localStorage with in-memory fallback, JSON values)
   * ------------------------------------------------------------------ */
  var memStore = {};
  /* 17 Dec: one tablet serves many pupils, so nothing is kept between visits. Every page load
   * (refresh or a new visit) starts from the beginning: progress lives in memory only, and any
   * progress an older version saved on this device is wiped here. */
  var lsOK = false;
  (function () {
    try {
      var ks = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(STORE_NS) === 0) ks.push(k);
      }
      ks.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) { /* storage blocked: nothing to wipe */ }
  })();
  var store = {
    get: function (key, dflt) {
      var raw = lsOK ? localStorage.getItem(STORE_NS + key) : memStore[key];
      if (raw === null || raw === undefined) return dflt === undefined ? null : dflt;
      try { return JSON.parse(raw); } catch (e) { return raw; }
    },
    set: function (key, val) {
      var raw = JSON.stringify(val === undefined ? null : val);
      if (lsOK) { try { localStorage.setItem(STORE_NS + key, raw); return; } catch (e) { /* quota */ } }
      memStore[key] = raw;
    },
    remove: function (key) {
      if (lsOK) localStorage.removeItem(STORE_NS + key);
      delete memStore[key];
    },
    clear: function () {
      if (lsOK) {
        var ks = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf(STORE_NS) === 0) ks.push(k);
        }
        ks.forEach(function (k) { localStorage.removeItem(k); });
      }
      memStore = {};
    }
  };

  /* ------------------------------------------------------------------ *
   * 4. Audio: one reusable voice element (unlocked by the first tap),
   *    small sfx pool, WebAudio beep fallback when an sfx file is missing.
   * ------------------------------------------------------------------ */
  var voice = MUTE ? null : new Audio();
  if (voice) { voice.preload = 'auto'; }
  var unlocked = false;
  var actx = null;
  var voiceToken = 0;
  var pendingResolve = null;
  var lastCode = null;
  var lastText = '';

  function silentWav() {
    // 0.05 s of silence, 8 kHz mono 8-bit PCM, built in memory (no file needed).
    var n = 400, buf = new Uint8Array(44 + n), dv = new DataView(buf.buffer);
    function s(o, t) { for (var i = 0; i < t.length; i++) buf[o + i] = t.charCodeAt(i); }
    s(0, 'RIFF'); dv.setUint32(4, 36 + n, true); s(8, 'WAVE'); s(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
    s(36, 'data'); dv.setUint32(40, n, true);
    for (var i = 0; i < n; i++) buf[44 + i] = 128;
    var bin = ''; for (var j = 0; j < buf.length; j++) bin += String.fromCharCode(buf[j]);
    return 'data:audio/wav;base64,' + btoa(bin);
  }

  /* Called on every real user activation (pointerup / touchend / click and every tap handler) until
   * it has worked: a touch `pointerdown` is not an activation, so the first try can be refused. */
  var sfxPrimed = {};
  function unlockAudio() {
    if (MUTE) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        if (!actx) actx = new AC();
        if (actx.state === 'suspended') { var rp = actx.resume(); if (rp && rp.catch) rp.catch(function () {}); }
      }
    } catch (e) { /* ignore */ }
    if (unlocked) return;
    if (voice && !voice.src) {
      try {
        voice.src = silentWav();
        var p = voice.play();
        if (p && p.then) p.then(function () { unlocked = true; }, function () {});
      } catch (e) { /* ignore */ }
    }
    /* prime each sfx element once (muted play + pause); never touch one that is sounding */
    Object.keys(sfxPool).forEach(function (k) {
      var a = sfxPool[k];
      if (sfxPrimed[k] || !a.paused) return;
      try {
        a.muted = true;
        var p2 = a.play();
        if (p2 && p2.then) p2.then(function () { sfxPrimed[k] = true; if (a.muted) { a.pause(); a.currentTime = 0; a.muted = false; } }, function () { a.muted = false; });
        else { sfxPrimed[k] = true; a.muted = false; }
      } catch (e) { a.muted = false; }
    });
    if (actx && actx.state === 'running' && Object.keys(sfxPool).every(function (k) { return sfxPrimed[k]; })) unlocked = true;
  }

  function beep(kind) {
    if (MUTE || !actx) return;
    try {
      var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      if (kind === 'ok') { o.type = 'sine'; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(990, t + .12); }
      else if (kind === 'no') { o.type = 'square'; o.frequency.setValueAtTime(220, t); o.frequency.setValueAtTime(160, t + .15); }
      else { o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); }
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .35);
      o.start(t); o.stop(t + .38);
    } catch (e) { /* ignore */ }
  }

  var sfxPool = {};
  var sfxBroken = {};
  function sfx(name) {          // name: 'ok' | 'no' | 'buzz'
    if (MUTE) return;
    if (sfxBroken[name]) { beep(name); return; }
    var a = sfxPool[name];
    if (!a) return beep(name);
    try { a.muted = false; a.currentTime = 0; var p = a.play(); if (p && p.then) p.then(function () { sfxPrimed[name] = true; }, function () { beep(name); }); }
    catch (e) { beep(name); }
  }
  if (!MUTE) {
    /* only the sfx files that ship in audio/ (sfx_ok, sfx_no). 'buzz' has no file and
     * uses the WebAudio beep, so no missing-file request shows in the console. */
    (CFG.sfxFiles || ['ok', 'no']).forEach(function (k) {
      var a = new Audio(AUDIO_DIR + 'sfx_' + k + '.mp3');
      a.preload = 'auto';
      if (k === 'buzz') a.volume = .5;
      a.addEventListener('error', function () { sfxBroken[k] = true; });
      sfxPool[k] = a;
    });
  }

  function setCaption(text, speaking) {
    var box = $('#sim-caption'), t = $('#sim-caption-text');
    if (!box || !t) return;
    var shown = light(text);
    t.textContent = shown;
    fitCaption();
    box.classList.toggle('is-empty', !text);
    box.classList.toggle('is-speaking', !!speaking);
  }

  /* The caption bubble has a fixed height (css/style.css: 2 lines on wide screens, 3 on 1024-wide,
   * 4 in portrait), so the stage above never resizes between lines. A line that needs more room
   * is set a little smaller until it fits (never under 62 %). */
  function fitCaption() {
    var t = $('#sim-caption-text');
    if (!t) return;
    t.style.fontSize = '';
    if (!t.clientHeight) return;
    var base = parseFloat(getComputedStyle(t).fontSize) || 28, k = 1;
    while (k > 0.62 && t.scrollHeight > t.clientHeight + 1) { k -= 0.04; t.style.fontSize = (base * k).toFixed(1) + 'px'; }
  }

  function stopVoice() {
    voiceToken++;
    if (voice) { try { voice.pause(); } catch (e) { /* ignore */ } }
    if (pendingResolve) { var r = pendingResolve; pendingResolve = null; r(false); }
    var box = $('#sim-caption'); if (box) box.classList.remove('is-speaking');
  }

  /* say(code[, opts]) -> Promise<boolean>. Resolves true when the line ended,
   * false when it was interrupted (another say, screen change). If the mp3 is
   * missing or audio is locked, the caption still shows and the promise
   * resolves after a reading-time delay, so screen flows never stall. */
  function sayRaw(code, opts) {
    opts = opts || {};
    var text = opts.text != null ? String(opts.text) : (VOICE[code] != null ? VOICE[code] : '');
    stopVoice();
    var my = voiceToken;
    lastCode = code; lastText = text;
    setCaption(text, !opts.silent);
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) {
        if (done) return; done = true;
        if (pendingResolve === finish) pendingResolve = null;
        if (my === voiceToken) { var box = $('#sim-caption'); if (box) box.classList.remove('is-speaking'); }
        clearTimeout(cap);
        resolve(v);
      }
      pendingResolve = finish;
      var cap = setTimeout(function () { finish(true); }, 40000);
      var fell = false, wd = 0;
      function fallback() { if (fell) return; fell = true; clearTimeout(wd); setTimeout(function () { if (my === voiceToken) finish(true); }, readMs(text)); }
      if (!voice || !code || (VOICE[code] == null || !hasRecording(code)) && !opts.src) { fallback(); return; }
      voice.onended = function () { clearTimeout(wd); if (my === voiceToken && !fell) finish(true); };
      voice.onerror = function () { if (my === voiceToken) fallback(); };
      voice.onplaying = function () { clearTimeout(wd); };
      /* a recording that does not start within 3 s (slow disk, blocked audio): go on by reading time */
      wd = setTimeout(function () { if (my === voiceToken && (voice.paused || voice.currentTime === 0)) fallback(); }, 3000);
      try {
        voice.src = opts.src || (AUDIO_DIR + code + '.mp3');
        voice.currentTime = 0;
        var p = voice.play();
        if (p && p.then) p.then(function () { unlocked = true; }, function () {
          if (my !== voiceToken) return;
          fallback();
        });
      } catch (e) { fallback(); }
    });
  }

  /* ------------------------------------------------------------------ *
   * 5. Guidance: ring + bouncing arrow on the current target(s);
   *    every other interactive element inside the stage is dimmed and inert.
   * ------------------------------------------------------------------ */
  var INTERACTIVE = '[data-tap],[data-drag],[data-drop],button,a[href],input,select,.tap';
  var guides = [];        // [{el, ring, arrow, opts}]
  var guideRaf = 0;

  function layer() { return $('#sim-guide-layer'); }

  /* the rAF loop keeps ring + arrow on the target while the layout moves; a slow timer backs it up
     (rAF stops in a hidden or background tab/pane, and the ring then stayed where the target WAS) */
  var guideTimer = 0;
  function placeGuides() {
    guideRaf = 0;
    positionGuides();
    if (guides.length) guideRaf = requestAnimationFrame(placeGuides);
  }
  function positionGuides() {
    if (!guides.length) return;
    var vh = window.innerHeight, vw = window.innerWidth;
    guides = guides.filter(function (g) {
      if (!attached(g.el)) { g.ring.remove(); g.arrow.remove(); return false; }
      return true;
    });
    guides.forEach(function (g) {
      var r = g.el.getBoundingClientRect();
      var hidden = r.width === 0 && r.height === 0;
      g.ring.style.display = g.arrow.style.display = hidden ? 'none' : '';
      if (hidden) return;
      var pad = g.opts.pad != null ? g.opts.pad : 10;
      var w = r.width + pad * 2, h = r.height + pad * 2;
      var round = g.opts.shape === 'circle' || (g.opts.shape !== 'box' && Math.max(w, h) / Math.min(w, h) < 1.35);
      g.ring.style.left = (r.left - pad) + 'px';
      g.ring.style.top = (r.top - pad) + 'px';
      g.ring.style.width = w + 'px';
      g.ring.style.height = h + 'px';
      g.ring.style.borderRadius = round ? '50%' : '26px';
      if (g.opts.arrow === false) { g.arrow.style.display = 'none'; return; }
      var dir = g.opts.arrow === 'up' || g.opts.arrow === 'down' ? fitDir(g, r, pad, g.opts.arrow) : autoDir(g, r, pad);
      var cx = Math.min(vw - 34, Math.max(34, r.left + r.width / 2));
      g.arrow.classList.toggle('is-up', dir === 'up');
      g.arrow.style.left = cx + 'px';
      g.arrow.style.top = (dir === 'down' ? (r.top - pad - 78) : Math.min(vh - 74, r.bottom + pad + 6)) + 'px';
    });
    placePath();
  }

  function overlaps(a, b) { return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  function frameOf(g) {
    var host = (g.el.closest && g.el.closest('.p3-st-box,.pano')) || $('#sim-stage');   /* a tour circle: the picture frame itself */
    return host ? host.getBoundingClientRect() : { top: 70, bottom: window.innerHeight };
  }
  /* a wanted side ('up' = arrow under the target, 'down' = above it) is kept unless the arrow would
     leave the frame there and fits on the other side */
  function fitDir(g, r, pad, want) {
    var hb = frameOf(g), vh = window.innerHeight;
    var aboveOk = r.top - pad - 80 >= Math.max(4, hb.top + 2), belowOk = r.bottom + pad + 80 <= Math.min(vh - 4, hb.bottom - 2);
    if (want === 'up') return belowOk || !aboveOk ? 'up' : 'down';
    return aboveOk || !belowOk ? 'down' : 'up';
  }
  function autoDir(g, r, pad) {
    var cx = r.left + r.width / 2, vh = window.innerHeight;
    var above = { left: cx - 30, right: cx + 30, top: r.top - pad - 80, bottom: r.top - pad };
    var below = { left: cx - 30, right: cx + 30, top: r.bottom + pad, bottom: r.bottom + pad + 80 };
    var others = guides.filter(function (o) { return o !== g; }).map(function (o) { return o.el.getBoundingClientRect(); });
    function free(box) { return !others.some(function (o) { return overlaps(box, o); }); }
    /* the arrow must stay inside the frame of its target: the station box, else the stage
       (never over the top bar, the «أعد الخطوة» button or the caption) */
    var hb = frameOf(g);
    var st = g.el.closest ? g.el.closest('.p3-st') : null;
    /* station title / season strip, and the names of quiz tiles already answered, are never covered */
    if (st) Array.prototype.forEach.call(st.querySelectorAll('.p3-st-title,.p3-st-seasons,.p3-st-tile.is-named .p3-st-tile-name'), function (n) {
      if (n !== g.el && !n.contains(g.el) && n.offsetWidth) others.push(n.getBoundingClientRect());
    });
    /* tour: the evidence counter and the tray in the top corners are never covered */
    var pn = g.el.closest ? g.el.closest('.pano') : null;
    if (pn && pn.parentNode) Array.prototype.forEach.call((g.el.closest('.s2-frame') || pn.parentNode).querySelectorAll('.pano-counter,.s2-tray'), function (n) {
      if (n.offsetWidth) others.push(n.getBoundingClientRect());
    });
    var aboveOk = above.top >= Math.max(4, hb.top + 2), belowOk = below.bottom <= Math.min(vh - 4, hb.bottom - 2);
    if (aboveOk && free(above)) return 'down';
    if (belowOk && free(below)) return 'up';
    return aboveOk ? 'down' : 'up';
  }
  /* path hint: a hand/dot that glides from guides[0] to guides[1] (drag steps) */
  var pathEl = null;
  function placePath() {
    if (!pathEl || guides.length < 2) return;
    var a = guides[0].el.getBoundingClientRect(), b = guides[1].el.getBoundingClientRect();
    pathEl.style.left = (a.left + a.width / 2) + 'px';
    pathEl.style.top = (a.top + a.height / 2) + 'px';
    pathEl.style.setProperty('--dx', (b.left + b.width / 2 - a.left - a.width / 2) + 'px');
    pathEl.style.setProperty('--dy', (b.top + b.height / 2 - a.top - a.height / 2) + 'px');
  }

  function applyDim(stage, opts) {
    clearDim();
    if (!stage || opts.dim === false) return;
    stage.classList.add('sim-guiding');
    var targets = guides.map(function (g) { return g.el; }).concat(toList(opts.keep));
    Array.prototype.forEach.call(stage.querySelectorAll(INTERACTIVE), function (n) {
      var related = targets.some(function (t) { return t === n || t.contains(n) || n.contains(t); });
      if (!related && !n.closest('[data-locked],[data-filled],.sim-ok')) n.classList.add('sim-dim');
    });
  }
  function clearDim() {
    var stage = $('#sim-stage');
    if (!stage) return;
    stage.classList.remove('sim-guiding');
    Array.prototype.forEach.call(stage.querySelectorAll('.sim-dim'), function (n) { n.classList.remove('sim-dim'); });
  }

  function unguideRaw() {
    guides.forEach(function (g) { g.ring.remove(); g.arrow.remove(); g.el.classList.remove('sim-guided'); });
    guides = [];
    if (pathEl) { pathEl.remove(); pathEl = null; }
    if (guideRaf) { cancelAnimationFrame(guideRaf); guideRaf = 0; }
    if (guideTimer) { clearInterval(guideTimer); guideTimer = 0; }
    clearDim();
  }

  /* guide(el | [el, el…] [, opts]) — opts: {arrow:'auto'|'up'|'down'|false, dim:true,
   * keep: el|[els] (stay active but no ring), pad:10, shape:'auto'|'circle'|'box',
   * path:true (with 2+ elements: a hand glides from the 1st to the 2nd = "drag this here")} */
  function guideRaw(target, opts) {
    opts = opts || {};
    unguideRaw();
    var L = layer();
    toList(target).filter(attached).forEach(function (el) {
      var ring = document.createElement('div'); ring.className = 'sim-ring';
      var arrow = document.createElement('div'); arrow.className = 'sim-arrow'; arrow.innerHTML = ARROW_SVG;
      L.appendChild(ring); L.appendChild(arrow);
      el.classList.add('sim-guided');
      el.classList.remove('sim-dim');
      /* a press target: the ring itself is pressable too (a press on the ring = a press on the target),
         so a press inside the glowing ring always counts. Never for drag/drop steps. */
      var tapEl = el.hasAttribute('data-tap') ? el : (el.closest ? el.closest('[data-tap]') : null);
      var noRing = function (n) { return n.hasAttribute('data-drag') || n.hasAttribute('data-drop') || n.classList.contains('pano-hs'); };   /* pano circles are picked on pointerup by the viewer */
      if (tapEl && !opts.path && !noRing(el) && !noRing(tapEl)) {
        ring.classList.add('is-press');
        ring.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (attached(tapEl)) tapEl.click(); });
      }
      guides.push({ el: el, ring: ring, arrow: arrow, opts: opts });
    });
    if (!guides.length) return;
    if (opts.path && guides.length >= 2) {
      pathEl = document.createElement('div'); pathEl.className = 'sim-path-hint';
      pathEl.innerHTML = '<img alt="" src="' + ART_DIR + 'ui/hand.svg">';
      L.appendChild(pathEl);
    }
    applyDim($('#sim-stage'), opts);
    placeGuides();
    guideTimer = setInterval(positionGuides, 120);
  }

  /* ------------------------------------------------------------------ *
   * 6. Feedback: ok / no
   * ------------------------------------------------------------------ */
  function badge(el, kind) {
    if (!attached(el)) return;
    var r = el.getBoundingClientRect();
    var b = document.createElement('div');
    b.className = 'sim-badge is-' + kind;
    b.textContent = kind === 'ok' ? '✔' : '✘';
    b.style.left = Math.min(window.innerWidth - 30, Math.max(30, r.left + 8)) + 'px';   // RTL: badge on the leading-left corner
    b.style.top = Math.max(30, r.top + 8) + 'px';
    layer().appendChild(b);
    setTimeout(function () { b.remove(); }, 950);
  }
  function okRaw(el, opts) {
    opts = opts || {};
    if (opts.sound !== false) sfx('ok');
    if (isEl(el)) {
      el.classList.remove('sim-no');
      el.classList.add('sim-ok');
      if (opts.badge !== false) badge(el, 'ok');
    }
    return new Promise(function (res) { setTimeout(res, 650); });
  }
  function noRaw(el, opts) {
    opts = opts || {};
    if (opts.sound !== false) sfx('no');
    try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(120); } catch (e) { /* ignore */ }
    if (isEl(el)) {
      el.classList.remove('sim-ok', 'sim-no');
      void el.offsetWidth;          // restart the shake animation
      el.classList.add('sim-no');
      if (opts.badge !== false) badge(el, 'no');
      setTimeout(function () { el.classList.remove('sim-no'); }, 900);
    }
    return new Promise(function (res) { setTimeout(res, 650); });
  }

  /* ------------------------------------------------------------------ *
   * 7. Drag helper (pointer events = touch + mouse + pen)
   * ------------------------------------------------------------------ */
  function hitTarget(list, x, y, el) {
    var best = null, bestD = Infinity, slop = 24;
    var er = el.getBoundingClientRect(), ex = er.left + er.width / 2, ey = er.top + er.height / 2;
    list.forEach(function (t) {
      if (t === el || !attached(t)) return;
      var r = t.getBoundingClientRect();
      var inPtr = x >= r.left - slop && x <= r.right + slop && y >= r.top - slop && y <= r.bottom + slop;
      var inCtr = ex >= r.left && ex <= r.right && ey >= r.top && ey <= r.bottom;
      if (!inPtr && !inCtr) return;
      var d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
      if (d < bestD) { bestD = d; best = t; }
    });
    return best;
  }

  /* drag(el, {targets, onDrop, onStart, place, feedback}) -> controller
   * onDrop(target, el) returns true/false (or a Promise of it).
   *   true  -> api.ok(el) (unless feedback:false), el is placed (place:'center'|'append'|'none'),
   *            and stays locked (no more dragging).
   *   false -> api.no(el) (unless feedback:false) and el snaps back to its start.
   * Dropped on nothing -> snaps back silently. */
  function makeDrag(el, opts, session) {
    opts = opts || {};
    var place = opts.place || 'center';
    var state = null, locked = false, destroyed = false;
    el.setAttribute('data-drag', '');
    el.style.touchAction = 'none';

    function setT(x, y) { el.style.translate = (x || y) ? (x + 'px ' + y + 'px') : ''; }
    function snapBack() {
      el.classList.add('sim-snapback');
      setT(0, 0);
      setTimeout(function () { el.classList.remove('sim-snapback'); }, 380);
    }
    function clearHover() { toList(opts.targets).forEach(function (t) { t.classList.remove('sim-drop-hover'); }); }

    function down(e) {
      if (locked || destroyed || state || !session.alive) return;
      if (el.classList.contains('sim-dim')) return;
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      unlockAudio();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      state = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      el.classList.remove('sim-snapback');
      el.classList.add('sim-dragging');
      if (opts.onStart) { try { opts.onStart(el); } catch (err) { console.error(err); } }
    }
    function move(e) {
      if (!state || e.pointerId !== state.id) return;
      e.preventDefault();
      state.dx = e.clientX - state.x; state.dy = e.clientY - state.y;
      setT(state.dx, state.dy);
      var list = toList(opts.targets), hit = hitTarget(list, e.clientX, e.clientY, el);
      list.forEach(function (t) { t.classList.toggle('sim-drop-hover', t === hit); });
    }
    function up(e) {
      if (!state || e.pointerId !== state.id) return;
      var s = state; state = null;
      el.classList.remove('sim-dragging');
      try { el.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      clearHover();
      function miss() { snapBack(); if (opts.onMiss) { try { opts.onMiss(el); } catch (err) { console.error(err); } } }
      if (e.type === 'pointercancel') { miss(); return; }
      var hit = hitTarget(toList(opts.targets), e.clientX, e.clientY, el);
      if (!hit) { miss(); return; }
      var res;
      try { res = opts.onDrop ? opts.onDrop(hit, el) : true; } catch (err) { console.error(err); res = false; }
      Promise.resolve(res).then(function (accepted) {
        if (destroyed || !session.alive) return;
        if (accepted) {
          locked = true;
          el.setAttribute('data-locked', '');
          hit.setAttribute('data-filled', '');
          ctl.target = hit;
          [el, hit].forEach(function (n) {   // a filled slot / placed card is never dimmed
            n.classList.remove('sim-dim');
            Array.prototype.forEach.call(n.querySelectorAll('.sim-dim'), function (c) { c.classList.remove('sim-dim'); });
          });
          el.style.cursor = 'default';
          if (place === 'append') { setT(0, 0); hit.appendChild(el); }
          else if (place === 'none') { setT(0, 0); }
          else {
            var er = el.getBoundingClientRect(), tr = hit.getBoundingClientRect();
            el.classList.add('sim-snapback');
            setT(s.dx + (tr.left + tr.width / 2) - (er.left + er.width / 2), s.dy + (tr.top + tr.height / 2) - (er.top + er.height / 2));
            setTimeout(function () { el.classList.remove('sim-snapback'); }, 380);
          }
          if (opts.feedback !== false) okRaw(el);
        } else {
          if (opts.feedback !== false) noRaw(el);
          snapBack();
        }
      });
    }
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    var ctl = {
      el: el,
      target: null,
      get locked() { return locked; },
      reset: function () { locked = false; state = null; el.removeAttribute('data-locked'); if (ctl.target) { ctl.target.removeAttribute('data-filled'); ctl.target = null; } el.style.cursor = ''; el.classList.remove('sim-dragging', 'sim-ok', 'sim-no'); setT(0, 0); },
      lock: function () { locked = true; el.setAttribute('data-locked', ''); },
      destroy: function () {
        destroyed = true;
        el.removeEventListener('pointerdown', down);
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
        clearHover();
      }
    };
    return ctl;
  }

  /* ------------------------------------------------------------------ *
   * 8. Screen manager, per-mount api objects, shell UI
   * ------------------------------------------------------------------ */
  var current = -1;
  var session = null;      // {alive, n, cleanups[]}
  var doneSet = {};

  function meta(n) { return (window.SCREEN_META || [])[n] || { n: n, station: 0, title: '' }; }
  function count() { return Math.max((window.SCREEN_META || []).length, 7); }

  function renderDots() {
    var box = $('#sim-dots'); if (!box) return;
    if (!box.children.length) {
      STATIONS.forEach(function (s) {
        var d = document.createElement('div');
        d.className = 'sim-dot';
        d.setAttribute('data-station', s);
        d.textContent = num(s);
        box.appendChild(d);
      });
    }
    var cur = meta(current).station;
    Array.prototype.forEach.call(box.children, function (d) {
      var s = +d.getAttribute('data-station');
      d.classList.toggle('is-current', s === cur);
      d.classList.toggle('is-done', !!doneSet[s] && s !== cur);
    });
  }

  function markDone(n) {
    var st = meta(n).station;
    if (st) { doneSet[st] = true; store.set('done', Object.keys(doneSet).map(Number)); }
    renderDots();
  }

  function makeApi(sess) {
    function live() { return sess.alive; }
    function track(fn) { sess.cleanups.push(fn); }
    var api = {
      /* --- contract --- */
      say: function (code, opts) { return live() ? sayRaw(code, opts) : Promise.resolve(false); },
      guide: function (el, opts) { if (live()) guideRaw(el, opts); },
      unguide: function () { if (live()) unguideRaw(); },
      ok: function (el, opts) { return live() ? okRaw(el, opts) : Promise.resolve(); },
      no: function (el, opts) { return live() ? noRaw(el, opts) : Promise.resolve(); },
      store: store,
      next: function () { if (live()) { markDone(sess.n); go(sess.n + 1); } },
      goto: function (n) { if (live()) go(n); },
      art: function (path) {
        path = String(path || '');
        if (/^(art\/|[a-z]+:|\.{0,2}\/)/i.test(path)) return path;
        return ART_DIR + path;
      },
      drag: function (el, opts) {
        if (!isEl(el)) return null;
        var c = makeDrag(el, opts, sess);
        track(c.destroy);
        return c;
      },
      /* 360° tour (js/viewer360.js). Auto-destroyed when the screen unmounts. */
      pano: function (container, opts) {
        if (!isEl(container) || !window.Viewer360) return null;
        var o = {}; Object.keys(opts || {}).forEach(function (k) { o[k] = opts[k]; });
        o.api = api;
        if (o.flat == null && (CFG.flat || /[?&]flat=1/.test(location.search))) o.flat = true;
        var v = window.Viewer360.create(container, o);
        track(v.destroy);
        return v;
      },
      /* --- helpers (auto-cleaned when the screen unmounts) --- */
      tap: function (el, fn) {
        if (!isEl(el)) return;
        el.setAttribute('data-tap', '');
        var h = function (e) {
          if (!live() || el.classList.contains('sim-dim')) return;
          unlockAudio();
          fn.call(el, e);
        };
        el.addEventListener('click', h);
        track(function () { el.removeEventListener('click', h); });
      },
      on: function (target, type, fn, o) {
        target.addEventListener(type, fn, o);
        track(function () { target.removeEventListener(type, fn, o); });
      },
      timeout: function (fn, ms) {
        var id = setTimeout(function () { if (live()) fn(); }, ms);
        track(function () { clearTimeout(id); });
        return id;
      },
      interval: function (fn, ms) {
        var id = setInterval(function () { if (live()) fn(); }, ms);
        track(function () { clearInterval(id); });
        return id;
      },
      wait: function (ms) {
        return new Promise(function (res) { var id = setTimeout(function () { res(live()); }, ms); track(function () { clearTimeout(id); res(false); }); });
      },
      sfx: function (name) { if (live()) sfx(name); },
      num: num,
      light: light,
      h: function (tag, attrs, kids) {
        var el = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
          var v = attrs[k];
          if (k === 'class') el.className = v;
          else if (k === 'text') el.textContent = v;
          else if (k === 'html') el.innerHTML = v;
          else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
          else if (v === true) el.setAttribute(k, '');
          else if (v != null && v !== false) el.setAttribute(k, v);
        });
        toListKids(kids).forEach(function (c) { el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
        return el;
      },
      complete: function () { if (live()) markDone(sess.n); },
      restart: function () { if (live()) { store.clear(); doneSet = {}; go(0); } },
      back: function () { goBack(); },
      alive: function () { return sess.alive; },
      index: sess.n,
      meta: meta(sess.n),
      voiceText: function (code) { return VOICE[code] || ''; },
      unlock: unlockAudio
    };
    return api;
  }
  function toListKids(k) { return k == null ? [] : (Array.isArray(k) ? k : [k]); }

  function goBack() {
    stopVoice();
    if (CFG.bookUrl) { location.href = CFG.bookUrl; return; }
    /* history.back() / window.close() can do nothing (a new tab opened from the e-book:
     * Safari blocks window.close()). If the page is still here, tell the pupil what to do. */
    var left = false;
    window.addEventListener('pagehide', function () { left = true; }, { once: true });
    try { if (history.length > 1) history.back(); else window.close(); } catch (e) { /* ignore */ }
    setTimeout(function () {
      if (left || document.visibilityState === 'hidden') return;
      var hint = 'أَغْلِقْ هَذِهِ الصَّفْحَةَ، وَارْجِعْ إِلَى الكِتَابِ.';
      lastCode = 'backHint'; lastText = hint;
      setCaption(hint, false);
    }, 700);
  }

  function fallbackScreen(n) {
    return {
      mount: function (root, api) {
        var box = api.h('div', { class: 'sim-fallback' }, [
          api.h('div', { text: meta(n).title || ('الشاشة ' + num(n)) }),
          api.h('button', { class: 'sim-btn', type: 'button', text: n >= count() - 1 ? 'أعد الجولة' : 'التالي' })
        ]);
        root.appendChild(box);
        var b = box.querySelector('button');
        api.tap(b, function () { if (n >= count() - 1) api.restart(); else api.next(); });
        api.guide(b);
      },
      unmount: function () {}
    };
  }

  function go(n) {
    n = Math.max(0, Math.min(count() - 1, n | 0));
    var stage = $('#sim-stage');
    // 1. tear down the old screen
    stopVoice();
    unguideRaw();
    if (session) {
      var old = session;
      old.alive = false;
      try { if (old.screen && old.screen.unmount) old.screen.unmount(); } catch (e) { console.error('[engine] unmount ' + old.n, e); }
      old.cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
      var oldRoot = old.root;
      if (oldRoot) {
        oldRoot.classList.add('sim-leave');
        setTimeout(function () { oldRoot.remove(); }, 380);
      }
    }
    // 2. build the new one
    current = n;
    var scr = (window.SCREENS || [])[n];
    if (!scr || typeof scr.mount !== 'function') scr = fallbackScreen(n);
    var root = document.createElement('div');
    root.className = 'sim-screen sim-enter sim-s' + n;
    root.setAttribute('data-screen', n);
    stage.appendChild(root);
    session = { alive: true, n: n, screen: scr, root: root, cleanups: [] };
    // 3. shell state
    var m = meta(n);
    var title = $('#sim-title'); if (title) title.textContent = m.station ? ('الخطوة ' + num(m.station) + ': ' + m.title) : APP_TITLE;
    var redo = $('#sim-redo'); if (redo) redo.hidden = !m.station;
    document.documentElement.setAttribute('data-screen', n);
    setCaption('', false);
    renderDots();
    store.set('screen', n);
    // 4. mount
    try { scr.mount(root, makeApi(session)); }
    catch (e) { console.error('[engine] mount ' + n, e); }
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('sim-enter'); }); });
  }

  function buildShell() {
    var app = $('#sim-app');
    if (!app) { app = document.createElement('div'); app.id = 'sim-app'; document.body.appendChild(app); }
    if (!$('#sim-top')) {
      app.insertAdjacentHTML('afterbegin',
        '<header id="sim-top">' +
          '<div id="sim-title">' + APP_TITLE + '</div>' +
          '<div id="sim-dots" aria-label="المحطات"></div>' +
          '<button id="sim-redo" type="button" hidden>' + REDO_SVG + '<span>أعد الخطوة</span></button>' +
        '</header>');
    }
    if (!$('#sim-stage')) app.insertAdjacentHTML('beforeend', '<main id="sim-stage"></main>');
    if (!$('#sim-caption')) {
      app.insertAdjacentHTML('beforeend',
        '<footer id="sim-caption" class="is-empty">' +
          '<img id="sim-caption-avatar" alt="">' +
          '<div id="sim-caption-text" aria-live="polite"></div>' +
          '<button id="sim-say-again" type="button" aria-label="أعد الجملة">' + SPEAKER_SVG + '</button>' +
        '</footer>');
    }
    if (!$('#sim-guide-layer')) {
      var gl = document.createElement('div'); gl.id = 'sim-guide-layer'; document.body.appendChild(gl);
    }
    var av = $('#sim-caption-avatar');
    /* caption avatar: the built-in palm badge (no art/ui/guide.png ships, so no missing-file
     * request). SIM_CONFIG.avatar = 'ui/xxx.png' uses a picture, with the badge as fallback. */
    if (av && !av.getAttribute('src')) {
      if (CFG.avatar) {
        av.addEventListener('error', function () {
          av.removeAttribute('src'); av.src = AVATAR_SVG; av.classList.add('is-builtin');
        }, { once: true });
        av.src = ART_DIR + CFG.avatar;
      } else { av.src = AVATAR_SVG; av.classList.add('is-builtin'); }
    }
    $('#sim-redo').addEventListener('click', function () { unlockAudio(); if (current >= 0) go(current); });
    $('#sim-say-again').addEventListener('click', function () {
      unlockAudio();
      if (!lastCode) return;
      /* Replaying a line is not an interruption: a screen still waiting on that line
       * gets the replay's result, so its flow goes on (screen 0 used to stall here). */
      var waiting = pendingResolve; pendingResolve = null;
      var p = sayRaw(lastCode, VOICE[lastCode] == null ? { text: lastText } : null);
      if (waiting) p.then(function (v) { waiting(v); });
    });
  }

  function startIndex() {
    if (CFG.start != null) return CFG.start | 0;
    var m = /(?:^#|[?&]s=)(\d)/.exec(location.hash || '') || /[?&]s=(\d)/.exec(location.search || '');
    return m ? +m[1] : 0;
  }

  function boot() {
    injectBaseCss();
    buildShell();
    (store.get('done', []) || []).forEach(function (s) { doneSet[s] = true; });
    // keyboard-free, tablet-first: block zoom gestures, context menu, text drag
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('dragstart', function (e) { e.preventDefault(); });
    document.addEventListener('pointerup', unlockAudio, true);
    document.addEventListener('touchend', unlockAudio, true);
    document.addEventListener('click', unlockAudio, true);
    window.addEventListener('pagehide', stopVoice);
    window.addEventListener('resize', function () { requestAnimationFrame(fitCaption); });
    go(startIndex());
  }

  /* Engine handle for debugging/tests (screens must use the api passed to mount). */
  window.SIM = {
    VOICE: VOICE,
    version: '1.0.0-p3',
    goto: function (n) { go(n); },
    get current() { return current; },
    store: store,
    unlock: unlockAudio,
    light: light
  };

  injectBaseCss();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
