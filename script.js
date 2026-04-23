const analysisVideo = document.getElementById('analysis-video');
const displayVideo = document.getElementById('display-video');
const posterStill = document.getElementById('poster-still');
const captureCanvas = document.getElementById('capture-canvas');

const statusDesc = document.getElementById('status-desc');
const coins = document.querySelectorAll('.coin');

const throwProgress = document.getElementById('throw-progress');
const primaryHexagramTitle = document.getElementById('primary-hexagram-title');
const primaryTrigrams = document.getElementById('primary-trigrams');
const primaryLines = document.getElementById('primary-lines');
const primaryText = document.getElementById('primary-text');

const changedHexagramTitle = document.getElementById('changed-hexagram-title');
const changedTrigrams = document.getElementById('changed-trigrams');
const changedLines = document.getElementById('changed-lines');
const changedText = document.getElementById('changed-text');

const movingLinesText = document.getElementById('moving-lines-text');
const finalReading = document.getElementById('final-reading');
const resetBtn = document.getElementById('reset-btn');
const exportBtn = document.getElementById('export-btn');

const stageBlurLayer = document.getElementById('stage-blur-layer');
const pageGlow = document.getElementById('page-glow');
const visionWarning = document.getElementById('vision-warning');
const distanceState = document.getElementById('distance-state');

const readingEmpty = document.getElementById('reading-empty');
const readingContent = document.getElementById('reading-content');
const miniLogText = document.getElementById('mini-log-text');

const rtYear = document.getElementById('rt-year');
const rtMonth = document.getElementById('rt-month');
const rtDay = document.getElementById('rt-day');
const rtWeekday = document.getElementById('rt-weekday');

const rightPanel = document.getElementById('right-panel');

let stream = null;
let analysisLoopStarted = false;
let isGrip = false;
let isAnimating = false;
let sessionComplete = false;
let throwCount = 0;
let lineResults = [];
let hasPassedDistanceCheck = false;
let lastCapturedImage = null;

const CLOSE_THRESHOLD = 0.08;

const trigramMap = {
  "111": { cn: "乾", en: "Heaven", symbol: "☰" },
  "110": { cn: "兑", en: "Lake", symbol: "☱" },
  "101": { cn: "离", en: "Fire", symbol: "☲" },
  "100": { cn: "震", en: "Thunder", symbol: "☳" },
  "011": { cn: "巽", en: "Wind", symbol: "☴" },
  "010": { cn: "坎", en: "Water", symbol: "☵" },
  "001": { cn: "艮", en: "Mountain", symbol: "☶" },
  "000": { cn: "坤", en: "Earth", symbol: "☷" }
};

const kingWenMap = {
  "乾": { "乾": 1, "兑": 43, "离": 14, "震": 34, "巽": 9, "坎": 5, "艮": 26, "坤": 11 },
  "兑": { "乾": 10, "兑": 58, "离": 38, "震": 54, "巽": 61, "坎": 60, "艮": 41, "坤": 19 },
  "离": { "乾": 13, "兑": 49, "离": 30, "震": 55, "巽": 37, "坎": 63, "艮": 22, "坤": 36 },
  "震": { "乾": 25, "兑": 17, "离": 21, "震": 51, "巽": 42, "坎": 3, "艮": 27, "坤": 24 },
  "巽": { "乾": 44, "兑": 28, "离": 50, "震": 32, "巽": 57, "坎": 48, "艮": 18, "坤": 46 },
  "坎": { "乾": 6, "兑": 47, "离": 64, "震": 40, "巽": 59, "坎": 29, "艮": 4, "坤": 7 },
  "艮": { "乾": 33, "兑": 31, "离": 56, "震": 62, "巽": 53, "坎": 39, "艮": 52, "坤": 15 },
  "坤": { "乾": 12, "兑": 45, "离": 35, "震": 16, "巽": 20, "坎": 8, "艮": 23, "坤": 2 }
};

const hexagramData = {
  1: { nameCn: "乾", nameEn: "The Creative", brief: "Strong creative force and initiative are present.", advice: "Act with confidence, but leave space for flexibility." },
  2: { nameCn: "坤", nameEn: "The Receptive", brief: "This is a time of support, patience, and steadiness.", advice: "Follow the flow of the situation instead of pushing too hard." },
  3: { nameCn: "屯", nameEn: "Difficulty at the Beginning", brief: "The beginning is uncertain and easily tangled.", advice: "Do not rush. Build the foundation first." },
  4: { nameCn: "蒙", nameEn: "Youthful Folly", brief: "There is still much to learn before clarity appears.", advice: "Stay curious and humble. Observe more before deciding." },
  5: { nameCn: "需", nameEn: "Waiting", brief: "The right timing has not fully arrived yet.", advice: "Gather strength and wait for a better moment." },
  6: { nameCn: "讼", nameEn: "Conflict", brief: "Tension, disagreement, or inner conflict may be present.", advice: "Do not get trapped in the fight itself. Focus on what truly matters." },
  7: { nameCn: "师", nameEn: "The Army", brief: "Discipline, structure, and clear direction are needed.", advice: "Stay grounded and move step by step." },
  8: { nameCn: "比", nameEn: "Holding Together", brief: "Connection, alliance, and trust are important now.", advice: "Look for support and meaningful cooperation." },
  9: { nameCn: "小畜", nameEn: "Small Taming", brief: "Progress is possible, but only in small and gradual ways.", advice: "Accumulate energy slowly instead of forcing a big leap." },
  10: { nameCn: "履", nameEn: "Treading", brief: "Careful movement and good judgment are essential.", advice: "Proceed with tact and awareness." },
  11: { nameCn: "泰", nameEn: "Peace", brief: "Things may begin to open and flow more smoothly.", advice: "Use this easier period to strengthen what matters." },
  12: { nameCn: "否", nameEn: "Standstill", brief: "Energy may feel blocked or stagnant.", advice: "Do not force movement. First understand where the blockage is." },
  13: { nameCn: "同人", nameEn: "Fellowship", brief: "Shared purpose and honest connection are highlighted.", advice: "Speak clearly and let others understand your intention." },
  14: { nameCn: "大有", nameEn: "Great Possession", brief: "There is abundance, strength, or opportunity here.", advice: "Use your advantages wisely and stay balanced." },
  15: { nameCn: "谦", nameEn: "Modesty", brief: "Quiet strength is more effective than display.", advice: "A humble approach will carry you further." },
  16: { nameCn: "豫", nameEn: "Enthusiasm", brief: "Excitement and momentum are building.", advice: "Move forward, but support your energy with a real plan." },
  17: { nameCn: "随", nameEn: "Following", brief: "This is a moment to follow what is naturally unfolding.", advice: "Read the situation carefully and move with it." },
  18: { nameCn: "蛊", nameEn: "Work on What Has Been Spoiled", brief: "Something old needs repair or correction.", advice: "Fix what is damaged before starting something new." },
  19: { nameCn: "临", nameEn: "Approach", brief: "An opportunity or new phase is drawing near.", advice: "Be open and prepared as things come closer." },
  20: { nameCn: "观", nameEn: "Contemplation", brief: "This is more a time to observe than to force action.", advice: "Step back and look at the whole picture." },
  21: { nameCn: "噬嗑", nameEn: "Biting Through", brief: "There is an obstacle, but it can be dealt with directly.", advice: "Face the problem at its core instead of circling around it." },
  22: { nameCn: "贲", nameEn: "Grace", brief: "Beauty, presentation, and form matter here.", advice: "Refinement can help, but do not rely only on appearance." },
  23: { nameCn: "剥", nameEn: "Splitting Apart", brief: "Something old may be falling away.", advice: "Let go of what has already lost its structure." },
  24: { nameCn: "复", nameEn: "Return", brief: "A return, renewal, or second chance is possible.", advice: "Go back to your true starting point and begin again." },
  25: { nameCn: "无妄", nameEn: "Innocence", brief: "Truth and sincerity are more important than calculation.", advice: "Move from what is real, not from overthinking." },
  26: { nameCn: "大畜", nameEn: "Great Taming", brief: "Power is gathering, but it should not be used too quickly.", advice: "Store strength and wait for the right time." },
  27: { nameCn: "颐", nameEn: "Nourishment", brief: "Care, support, and inner replenishment are needed.", advice: "Take care of your body, mind, and basic stability first." },
  28: { nameCn: "大过", nameEn: "Great Preponderance", brief: "The pressure is heavy and the structure may feel overloaded.", advice: "Reduce the burden and do not carry everything alone." },
  29: { nameCn: "坎", nameEn: "The Abysmal", brief: "There may be uncertainty, repetition, or emotional risk.", advice: "Move carefully and do not panic." },
  30: { nameCn: "离", nameEn: "The Clinging", brief: "Clarity, illumination, and awareness are emphasized.", advice: "Name things clearly. Understanding brings power." },
  31: { nameCn: "咸", nameEn: "Influence", brief: "Attraction, response, and emotional sensitivity are active.", advice: "Notice what truly moves you and why." },
  32: { nameCn: "恒", nameEn: "Duration", brief: "Consistency matters more than sudden emotion.", advice: "Build something steady instead of chasing intensity." },
  33: { nameCn: "遯", nameEn: "Retreat", brief: "Withdrawal may be wise at this time.", advice: "Stepping back can be a form of protection, not defeat." },
  34: { nameCn: "大壮", nameEn: "Great Power", brief: "Strong force is available, but control is necessary.", advice: "Use power carefully rather than dramatically." },
  35: { nameCn: "晋", nameEn: "Progress", brief: "Things may be moving forward and becoming clearer.", advice: "Advance steadily and do not ignore details." },
  36: { nameCn: "明夷", nameEn: "Darkening of the Light", brief: "Your light may need protection rather than exposure.", advice: "Protect yourself instead of proving everything right now." },
  37: { nameCn: "家人", nameEn: "The Family", brief: "Roles, relationships, and structure matter now.", advice: "Clarify responsibilities and emotional boundaries." },
  38: { nameCn: "睽", nameEn: "Opposition", brief: "Differences in perspective may be strong.", advice: "Accept the difference first, then look for connection." },
  39: { nameCn: "蹇", nameEn: "Obstruction", brief: "Progress may feel blocked or difficult.", advice: "Do not push harder. Try a different way." },
  40: { nameCn: "解", nameEn: "Deliverance", brief: "Release and relief are possible now.", advice: "Loosen what is tense and let some weight go." },
  41: { nameCn: "损", nameEn: "Decrease", brief: "This moment calls for reduction rather than addition.", advice: "Remove what is unnecessary and protect the essential." },
  42: { nameCn: "益", nameEn: "Increase", brief: "Growth, help, and strengthening are available.", advice: "Invest your energy where it truly matters." },
  43: { nameCn: "夬", nameEn: "Breakthrough", brief: "A decision or clear cut may be necessary.", advice: "Be direct, but think through the consequences first." },
  44: { nameCn: "姤", nameEn: "Coming to Meet", brief: "A strong influence may enter suddenly.", advice: "Stay clear-minded and do not get swept away too fast." },
  45: { nameCn: "萃", nameEn: "Gathering Together", brief: "People, energy, and emotion may be collecting around you.", advice: "Join what strengthens you, but keep your own center." },
  46: { nameCn: "升", nameEn: "Pushing Upward", brief: "Growth happens through steady upward effort.", advice: "Small progress is still real progress." },
  47: { nameCn: "困", nameEn: "Oppression", brief: "You may feel restricted, drained, or compressed.", advice: "Protect your energy and do not overforce yourself." },
  48: { nameCn: "井", nameEn: "The Well", brief: "True value lies deeper than surface movement.", advice: "Return to your core resources." },
  49: { nameCn: "革", nameEn: "Revolution", brief: "Change is needed and old forms may no longer fit.", advice: "Transform with awareness, not impulse." },
  50: { nameCn: "鼎", nameEn: "The Cauldron", brief: "This is a time of refinement, transformation, and elevation.", advice: "Rework what you already have into something richer." },
  51: { nameCn: "震", nameEn: "The Arousing", brief: "A sudden shake or awakening may appear.", advice: "Stabilize yourself before reacting." },
  52: { nameCn: "艮", nameEn: "Keeping Still", brief: "Stillness and boundary are important now.", advice: "Pause, reset, and do not overload yourself." },
  53: { nameCn: "渐", nameEn: "Development", brief: "Gradual progress is favored over speed.", advice: "Trust a slow and steady process." },
  54: { nameCn: "归妹", nameEn: "The Marrying Maiden", brief: "A relationship or situation may contain imbalance.", advice: "Do not ignore your own position just to stay connected." },
  55: { nameCn: "丰", nameEn: "Abundance", brief: "Energy is high and things may feel very full or intense.", advice: "Stay calm even when everything feels vivid." },
  56: { nameCn: "旅", nameEn: "The Wanderer", brief: "This may be a temporary or transitional phase.", advice: "Find a small center of stability inside change." },
  57: { nameCn: "巽", nameEn: "The Gentle", brief: "Gentle persistence works better than force.", advice: "Move softly but steadily." },
  58: { nameCn: "兑", nameEn: "The Joyous", brief: "Conversation, release, and openness are favored.", advice: "Share honestly. Expression can lighten the situation." },
  59: { nameCn: "涣", nameEn: "Dispersion", brief: "What was stuck may begin to dissolve.", advice: "Let emotion move instead of holding it too tightly." },
  60: { nameCn: "节", nameEn: "Limitation", brief: "Structure, boundaries, and moderation are essential.", advice: "A healthy limit can create freedom." },
  61: { nameCn: "中孚", nameEn: "Inner Truth", brief: "The real answer comes from inner honesty.", advice: "Be truthful with yourself before anything else." },
  62: { nameCn: "小过", nameEn: "Small Exceeding", brief: "Small adjustments are favored over large moves.", advice: "Take careful steps instead of dramatic ones." },
  63: { nameCn: "既济", nameEn: "After Completion", brief: "Something may look complete, but upkeep still matters.", advice: "Do not relax too early. What comes after completion matters too." },
  64: { nameCn: "未济", nameEn: "Before Completion", brief: "The process is not finished yet.", advice: "Stay patient and complete the final part carefully." }
};

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});

hands.onResults(onResults);

function updateLiveDate() {
  const now = new Date();
  rtYear.innerText = now.getFullYear();
  rtMonth.innerText = now.toLocaleString('en-US', { month: 'long' }).toUpperCase();
  rtDay.innerText = String(now.getDate()).padStart(2, '0');
  rtWeekday.innerText = now.toLocaleString('en-US', { weekday: 'long' }).toUpperCase();
}

function setVisionMode(active) {
  if (active) {
    stageBlurLayer.classList.add('blurred');
    pageGlow.classList.add('active');
    visionWarning.classList.add('active');
  } else {
    stageBlurLayer.classList.remove('blurred');
    pageGlow.classList.remove('active');
    visionWarning.classList.remove('active');
  }
}

function getHandScale(landmarks) {
  const xs = landmarks.map(point => point.x);
  const ys = landmarks.map(point => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return (maxX - minX) * (maxY - minY);
}

function updateDistanceFeedback(results) {
  if (hasPassedDistanceCheck) {
    setVisionMode(false);
    distanceState.innerText = "READY";
    return;
  }

  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    distanceState.innerText = "NO HAND DETECTED";
    setVisionMode(true);
    return;
  }

  const landmarks = results.multiHandLandmarks[0];
  const handScale = getHandScale(landmarks);

  if (handScale >= CLOSE_THRESHOLD) {
    hasPassedDistanceCheck = true;
    distanceState.innerText = "READY";
    setVisionMode(false);
    statusDesc.innerText = "MAKE A FIST TO START";
  } else {
    distanceState.innerText = "MOVE CLOSER";
    setVisionMode(true);
  }
}

function getCoinValue(isHeads) {
  return isHeads ? 3 : 2;
}

function getLineInfo(total) {
  if (total === 6) return { total: 6, yinYang: 0, moving: true, label: "Old Yin", short: "OLD YIN" };
  if (total === 7) return { total: 7, yinYang: 1, moving: false, label: "Young Yang", short: "YANG" };
  if (total === 8) return { total: 8, yinYang: 0, moving: false, label: "Young Yin", short: "YIN" };
  return { total: 9, yinYang: 1, moving: true, label: "Old Yang", short: "OLD YANG" };
}

function getChangedYinYang(line) {
  if (!line.moving) return line.yinYang;
  return line.yinYang === 1 ? 0 : 1;
}

function bitsToTrigram(bits) {
  return trigramMap[bits];
}

function getHexagramNumber(lowerTrigramCn, upperTrigramCn) {
  return kingWenMap[upperTrigramCn][lowerTrigramCn];
}

function buildHexagram(lines) {
  const primaryBits = lines.map(line => String(line.yinYang));
  const changedBits = lines.map(line => String(getChangedYinYang(line)));

  const primaryLowerBits = primaryBits.slice(0, 3).join('');
  const primaryUpperBits = primaryBits.slice(3, 6).join('');
  const changedLowerBits = changedBits.slice(0, 3).join('');
  const changedUpperBits = changedBits.slice(3, 6).join('');

  const primaryLower = bitsToTrigram(primaryLowerBits);
  const primaryUpper = bitsToTrigram(primaryUpperBits);
  const changedLower = bitsToTrigram(changedLowerBits);
  const changedUpper = bitsToTrigram(changedUpperBits);

  const primaryNumber = getHexagramNumber(primaryLower.cn, primaryUpper.cn);
  const changedNumber = getHexagramNumber(changedLower.cn, changedUpper.cn);

  return {
    primary: {
      number: primaryNumber,
      info: hexagramData[primaryNumber],
      lower: primaryLower,
      upper: primaryUpper
    },
    changed: {
      number: changedNumber,
      info: hexagramData[changedNumber],
      lower: changedLower,
      upper: changedUpper
    }
  };
}

function getMovingLines(lines) {
  const arr = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].moving) arr.push(i + 1);
  }
  return arr;
}

function makeLineHtmlFromLines(lines, changedMode = false) {
  let html = '';

  for (let i = 5; i >= 0; i--) {
    if (!lines[i]) {
      html += `
        <div class="hex-row">
          <div class="line-name"></div>
          <div class="hex-line yin"><span></span><span></span></div>
        </div>
      `;
      continue;
    }

    const line = lines[i];
    const yinYang = changedMode ? getChangedYinYang(line) : line.yinYang;
    const lineName = yinYang === 1 ? 'Yang' : 'Yin';

    html += `<div class="hex-row">`;
    html += `<div class="line-name">${lineName}</div>`;

    if (yinYang === 1) {
      html += `<div class="hex-line yang"></div>`;
    } else {
      html += `<div class="hex-line yin"><span></span><span></span></div>`;
    }

    html += `</div>`;
  }

  return html;
}

function updateThrowProgress() {
  throwProgress.innerText = `${throwCount} / 6`;
}

function updateMiniLog() {
  if (lineResults.length === 0) {
    miniLogText.innerText = "No lines cast yet.";
    return;
  }

  miniLogText.innerText = lineResults.map((line, index) => `${index + 1}:${line.short}`).join(" · ");
}

function renderLiveHexagrams() {
  primaryLines.innerHTML = makeLineHtmlFromLines(lineResults, false);

  if (lineResults.length < 6) {
    primaryHexagramTitle.innerText = "BUILDING";
    primaryTrigrams.innerText = `Lines cast: ${lineResults.length} / 6`;

    changedHexagramTitle.innerText = "WAITING";
    changedTrigrams.innerText = "Will appear after six throws";
    changedLines.innerHTML = makeLineHtmlFromLines([], true);
    return;
  }

  const result = buildHexagram(lineResults);

  primaryHexagramTitle.innerText = `${result.primary.number}. ${result.primary.info.nameEn}`;
  primaryTrigrams.innerText = `${result.primary.upper.en} ${result.primary.upper.symbol} / ${result.primary.lower.en} ${result.primary.lower.symbol}`;

  changedHexagramTitle.innerText = `${result.changed.number}. ${result.changed.info.nameEn}`;
  changedTrigrams.innerText = `${result.changed.upper.en} ${result.changed.upper.symbol} / ${result.changed.lower.en} ${result.changed.lower.symbol}`;
  changedLines.innerHTML = makeLineHtmlFromLines(lineResults, true);
}

function generateReading(primaryInfo, changedInfo, movingLines) {
  let movingText = '';
  let overallText = '';

  if (movingLines.length === 0) {
    movingText = 'No moving lines. This reading focuses on the present state.';
    overallText = `Your current energy is ${primaryInfo.nameEn} (${primaryInfo.nameCn}). ${primaryInfo.brief} ${primaryInfo.advice}`;
  } else if (movingLines.length <= 2) {
    movingText = `Moving lines: ${movingLines.join(', ')}. The change has started but is still early.`;
    overallText = `The present condition is ${primaryInfo.nameEn} (${primaryInfo.nameCn}). ${primaryInfo.brief} The next direction is ${changedInfo.nameEn} (${changedInfo.nameCn}). ${changedInfo.brief}`;
  } else if (movingLines.length <= 4) {
    movingText = `Moving lines: ${movingLines.join(', ')}. The situation is actively changing.`;
    overallText = `The current form is ${primaryInfo.nameEn} (${primaryInfo.nameCn}). ${primaryInfo.brief} The changing hexagram is ${changedInfo.nameEn} (${changedInfo.nameCn}). ${changedInfo.brief}`;
  } else {
    movingText = `Moving lines: ${movingLines.join(', ')}. A major shift is unfolding.`;
    overallText = `The current form shown by ${primaryInfo.nameEn} (${primaryInfo.nameCn}) is already close to becoming ${changedInfo.nameEn} (${changedInfo.nameCn}). ${primaryInfo.brief} ${changedInfo.brief}`;
  }

  return { movingText, overallText };
}

function renderFinalResult() {
  const result = buildHexagram(lineResults);
  const movingLines = getMovingLines(lineResults);
  const reading = generateReading(result.primary.info, result.changed.info, movingLines);

  primaryText.innerText = `${result.primary.info.brief} ${result.primary.info.advice}`;
  changedText.innerText = `${result.changed.info.brief} ${result.changed.info.advice}`;
  movingLinesText.innerText = movingLines.length === 0 ? 'No moving lines in this reading.' : reading.movingText;
  finalReading.innerText = reading.overallText;

  readingEmpty.classList.add('hidden');
  readingContent.classList.remove('hidden');
}

function captureFilteredFrame() {
  if (!displayVideo || displayVideo.readyState < 2) return null;

  const width = displayVideo.videoWidth || 640;
  const height = displayVideo.videoHeight || 480;

  captureCanvas.width = width;
  captureCanvas.height = height;

  const ctx = captureCanvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.filter = "invert(1) contrast(1.22) saturate(1.2) hue-rotate(170deg)";
  ctx.drawImage(displayVideo, 0, 0, width, height);
  ctx.restore();

  return captureCanvas.toDataURL('image/png');
}

function recordThrow(coinFaces) {
  const total = coinFaces.reduce((sum, face) => sum + getCoinValue(face), 0);
  const lineInfo = getLineInfo(total);

  lineResults.push({
    coinFaces,
    total: lineInfo.total,
    yinYang: lineInfo.yinYang,
    moving: lineInfo.moving,
    label: lineInfo.label,
    short: lineInfo.short
  });

  throwCount = lineResults.length;
  updateThrowProgress();
  updateMiniLog();
  renderLiveHexagrams();

  if (throwCount < 6) {
    statusDesc.innerText = `THROW ${throwCount} COMPLETE. MAKE A FIST FOR THROW ${throwCount + 1}`;
  } else {
    sessionComplete = true;
    statusDesc.innerText = `READING COMPLETE`;
    renderFinalResult();
  }
}

function onResults(results) {
  updateDistanceFeedback(results);

  if (sessionComplete) return;
  if (isAnimating) return;
  if (!hasPassedDistanceCheck) return;
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;

  const landmarks = results.multiHandLandmarks[0];
  const distance = Math.hypot(
    landmarks[8].x - landmarks[0].x,
    landmarks[8].y - landmarks[0].y
  );

  if (distance < 0.18 && !isGrip) {
    isGrip = true;
    handleGrab();
  } else if (distance > 0.45 && isGrip) {
    isGrip = false;
    lastCapturedImage = captureFilteredFrame();
    handleThrow();
  }
}

function handleGrab() {
  if (sessionComplete || isAnimating || !hasPassedDistanceCheck) return;

  statusDesc.innerText = "OPEN HAND TO THROW";

  coins.forEach((coin) => {
    coin.style.transform = "translateY(-150px) scale(0.6) rotateX(20deg)";
    coin.style.opacity = "0.76";
  });
}

function handleThrow() {
  if (sessionComplete || isAnimating || !hasPassedDistanceCheck) return;

  isAnimating = true;
  statusDesc.innerText = `THROW ${throwCount + 1} / 6`;

  const coinFaces = [];

  coins.forEach((coin) => {
    const isHeads = Math.random() > 0.5;
    coinFaces.push(isHeads);

    const spinRoll = Math.floor(Math.random() * 1080 + 720);

    coin.style.opacity = "1";
    coin.style.transition = "transform 0.4s ease-out";
    coin.style.transform = `translateY(-250px) scale(1.5) rotateY(${spinRoll}deg) rotateX(${spinRoll}deg)`;

    setTimeout(() => {
      coin.style.transition = "transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
      const finalDrift = (Math.random() - 0.5) * 30;
      const targetY = isHeads ? 0 : 180;
      coin.style.transform = `translateY(0) scale(1) rotateY(${targetY}deg) rotateZ(${finalDrift}deg)`;
    }, 400);
  });

  setTimeout(() => {
    recordThrow(coinFaces);
    isAnimating = false;
  }, 1100);
}

function resetCoins() {
  coins.forEach((coin) => {
    coin.style.transition = "transform 0.5s ease, opacity 0.5s ease";
    coin.style.transform = "translateY(0) scale(1) rotateY(0deg) rotateX(0deg) rotateZ(0deg)";
    coin.style.opacity = "1";
  });
}

function resetSession() {
  isGrip = false;
  isAnimating = false;
  sessionComplete = false;
  throwCount = 0;
  lineResults = [];
  hasPassedDistanceCheck = false;
  lastCapturedImage = null;

  posterStill.src = "";
  posterStill.style.opacity = "0";
  displayVideo.style.opacity = "1";

  updateThrowProgress();
  updateMiniLog();
  resetCoins();
  setVisionMode(true);

  primaryHexagramTitle.innerText = "WAITING";
  primaryTrigrams.innerText = "Complete six throws";
  primaryLines.innerHTML = makeLineHtmlFromLines([], false);

  changedHexagramTitle.innerText = "WAITING";
  changedTrigrams.innerText = "Will appear after six throws";
  changedLines.innerHTML = makeLineHtmlFromLines([], true);

  readingEmpty.classList.remove('hidden');
  readingContent.classList.add('hidden');

  primaryText.innerText = '';
  changedText.innerText = '';
  movingLinesText.innerText = '';
  finalReading.innerText = '';

  statusDesc.innerText = "MOVE YOUR HAND CLOSER TO THE CAMERA";
  distanceState.innerText = stream ? "NO HAND DETECTED" : "WAITING FOR CAMERA...";
}

async function exportRightPanel() {
  try {
    const filteredFrame = captureFilteredFrame();

    if (filteredFrame) {
      posterStill.src = filteredFrame;
      posterStill.style.opacity = "1";
      displayVideo.style.opacity = "0";
    }

    const canvas = await html2canvas(rightPanel, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
      ignoreElements: (element) => element.classList.contains('no-export') || element.id === 'export-btn'
    });

    const imgData = canvas.toDataURL("image/png");
    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? "landscape" : "portrait",
      unit: "px",
      format: [canvas.width, canvas.height]
    });

    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);

    const dateStamp = new Date().toISOString().slice(0, 10);
    pdf.save(`fortune-reading-${dateStamp}.pdf`);

    posterStill.style.opacity = "0";
    displayVideo.style.opacity = "1";
  } catch (error) {
    console.error(error);
    posterStill.style.opacity = "0";
    displayVideo.style.opacity = "1";
  }
}

async function startCamera() {
  try {
    statusDesc.innerText = "REQUESTING CAMERA...";
    distanceState.innerText = "REQUESTING CAMERA";

    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });

    displayVideo.srcObject = stream;
    analysisVideo.srcObject = stream;

    await displayVideo.play();
    await analysisVideo.play();

    statusDesc.innerText = "MOVE YOUR HAND CLOSER TO THE CAMERA";
    distanceState.innerText = "NO HAND DETECTED";

    startAnalysisLoop();
  } catch (error) {
    console.error(error);
    statusDesc.innerText = "CAMERA ACCESS FAILED";
    distanceState.innerText = "CAMERA BLOCKED";
  }
}

function startAnalysisLoop() {
  if (analysisLoopStarted) return;
  analysisLoopStarted = true;

  const loop = async () => {
    if (analysisVideo.readyState >= 2) {
      try {
        await hands.send({ image: analysisVideo });
      } catch (error) {
        console.error(error);
      }
    }
    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
}

resetBtn.addEventListener('click', resetSession);
exportBtn.addEventListener('click', exportRightPanel);

updateLiveDate();
setInterval(updateLiveDate, 30000);

updateThrowProgress();
updateMiniLog();
primaryLines.innerHTML = makeLineHtmlFromLines([], false);
changedLines.innerHTML = makeLineHtmlFromLines([], true);
setVisionMode(true);

startCamera();