const TOTAL_STEPS = 6;

const CONFIG = {
  sheetName: "NIC data",
  effectiveViewFt: 15,
  defaultCameraWatts: 7.0,
  camsPerPalletSet: 3,
  palletAreaSqftPerSet: 4000,
  aisleMetersPerCam: 15,
  smallRoomCams: 1,
  mediumRoomCams: 2,
  openAreaSqftPerCam: 1200,
  dedicatedZoneSqft: 250,
  mountHeightFt: 10.0,
  spareMetersPer500Sqft: 50,
  cat6BoxMeters: 305,
  maxEthernetMeters: 90,
  defaultFps: 20,
  defaultBitrateKbps: 1024,
  baselineFps: 20,
  h265PlusFactor: 0.5,
  storageOverheadFactor: 1.15,
};

// Seeded from "NIC data" (Sheet1) using Round up cost
const NIC_CATALOG = {
  cameras: [
    {
      id: "PT-NC320P1-N(D2)",
      modelNumber: "PT-NC320P1-N(D2)",
      itemType: "4 mm IP bullet camera projects series",
      make: "Prama Hikvision",
      focalLength: "4mm",
      fovDeg: 78,
      watts: 7.0,
      roundUpCost: 3000,
    },
    {
      id: "PT NC323P1 N D2",
      modelNumber: "PT NC323P1 N D2",
      itemType: "2.8 mm IP dome camera projects series",
      make: "Prama Hikvision",
      focalLength: "2.8mm",
      fovDeg: 95,
      watts: 7.0,
      roundUpCost: 3000,
    },
  ],
  switches: [
    {
      id: "Cisco C1300-24P-4G 195W",
      modelNumber: "Cisco C1300-24P-4G 195W",
      itemType: "24 port POE switch",
      make: "Cisco",
      ports: 24,
      poeBudgetWatts: 195,
      roundUpCost: 38000,
    },
    {
      id: "CP-ANW-HPU8H2-N12",
      modelNumber: "CP-ANW-HPU8H2-N12",
      itemType: "8 port POE switch",
      make: "CP plus",
      ports: 8,
      poeBudgetWatts: 96,
      roundUpCost: 1500,
    },
  ],
  nvrs: [
    {
      id: "DS-7616NXI-K2",
      modelNumber: "DS-7616NXI-K2",
      itemType: "16 ch NVR 2 SATA",
      make: "Prama Hikvision",
      channels: 16,
      sataBays: 2,
      roundUpCost: 10000,
    },
    {
      id: "DS-7716NXI-K4",
      modelNumber: "DS-7716NXI-K4",
      itemType: "16 ch NVR 4 SATA",
      make: "Prama Hikvision",
      channels: 16,
      sataBays: 4,
      roundUpCost: 19000,
    },
    {
      id: "DS-7608NXI-K2/DS-7608NI-K2",
      modelNumber: "DS-7608NXI-K2/DS-7608NI-K2",
      itemType: "8 ch NVR 2 SATA",
      make: "Prama Hikvision",
      channels: 8,
      sataBays: 2,
      roundUpCost: 8500,
    },
  ],
  hdds: [
    {
      id: "Seagate SV35 8TB",
      modelNumber: "Seagate SV35",
      itemType: "8 TB HDD",
      make: "Seagate",
      capacityTb: 8,
      roundUpCost: 34000,
    },
    {
      id: "Seagate SV35 6TB",
      modelNumber: "Seagate SV35",
      itemType: "6 TB HDD",
      make: "Seagate",
      capacityTb: 6,
      roundUpCost: 22000,
    },
  ],
  accessories: {
    lcToLcCable: {
      itemType: "LC to LC cable",
      roundUpCost: 1000,
    },
    sfpModule: {
      itemType: "SFP module",
      roundUpCost: 1100,
    },
  },
};

const BASELINE_PIXELS = 1080 * 1920;

const RESOLUTION_PRESETS = {
  "1280x720": {
    width: 1280,
    height: 720,
    label: "1280×720 (1MP)",
    mpLabel: "1MP",
  },
  "1080x1920": {
    width: 1080,
    height: 1920,
    label: "1080×1920 (2MP)",
    mpLabel: "2MP",
  },
  "2560x1440": {
    width: 2560,
    height: 1440,
    label: "2560×1440 (4MP)",
    mpLabel: "4MP",
  },
};

function createDefaultAisleGroups() {
  return [{ id: 1, count: 5, lengthMeters: 30 }];
}

function createDefaultRooms() {
  return [
    { id: 1, name: "Office Room", size: "small", cameras: CONFIG.smallRoomCams },
    { id: 2, name: "Storage Room", size: "medium", cameras: CONFIG.mediumRoomCams },
  ];
}

const DEFAULT_STATE = {
  currentStep: 1,
  highestUnlockedStep: 1,
  camsPerGate: 1,
  camsPerDock: 2,
  camsPerTable: 1,
  cameraItemType: NIC_CATALOG.cameras[0].itemType,
  switchItemType: NIC_CATALOG.switches[0].itemType,
  nvrItemType: NIC_CATALOG.nvrs[0].itemType,
  totalAreaSqft: 5000,
  palletAreaSqft: 0,
  totalGates: 1,
  totalDocks: 3,
  totalTables: 2,
  aisleGroups: createDefaultAisleGroups(),
  nextAisleGroupId: 2,
  hasRooms: true,
  rooms: createDefaultRooms(),
  nextRoomId: 3,
  includeOpenAreaCams: false,
  videoResolution: "1080x1920",
  videoFps: CONFIG.defaultFps,
  videoBitrateKbps: CONFIG.defaultBitrateKbps,
  retentionDays: 30,
  h265Plus: false,
};

let state = {
  ...DEFAULT_STATE,
  aisleGroups: createDefaultAisleGroups(),
  rooms: createDefaultRooms(),
};
let calcNoticeText = "";

const els = {
  stepTabs: [...document.querySelectorAll(".step-tab")],
  stepPages: [...document.querySelectorAll(".step-page")],
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  stepIndicator: document.getElementById("stepIndicator"),
  step1Error: document.getElementById("step1Error"),
  step2Error: document.getElementById("step2Error"),
  step4Error: document.getElementById("step4Error"),
  step5Error: document.getElementById("step5Error"),
  camsPerGate: document.getElementById("camsPerGate"),
  camsPerDock: document.getElementById("camsPerDock"),
  camsPerTable: document.getElementById("camsPerTable"),
  cameraItemTypeSelect: document.getElementById("cameraItemTypeSelect"),
  cameraItemTypeHint: document.getElementById("cameraItemTypeHint"),
  switchItemTypeSelect: document.getElementById("switchItemTypeSelect"),
  switchItemTypeHint: document.getElementById("switchItemTypeHint"),
  nvrItemTypeSelect: document.getElementById("nvrItemTypeSelect"),
  nvrItemTypeHint: document.getElementById("nvrItemTypeHint"),
  totalAreaSqft: document.getElementById("totalAreaSqft"),
  sparePreview: document.getElementById("sparePreview"),
  palletAreaSqft: document.getElementById("palletAreaSqft"),
  palletAreaHint: document.getElementById("palletAreaHint"),
  totalGates: document.getElementById("totalGates"),
  totalDocks: document.getElementById("totalDocks"),
  totalTables: document.getElementById("totalTables"),
  aisleCountInput: document.getElementById("aisleCountInput"),
  aisleLengthMetersInput: document.getElementById("aisleLengthMetersInput"),
  aisleLengthPreview: document.getElementById("aisleLengthPreview"),
  addAisleGroupBtn: document.getElementById("addAisleGroupBtn"),
  aisleGroupsList: document.getElementById("aisleGroupsList"),
  aisleTotalCountKpi: document.getElementById("aisleTotalCountKpi"),
  aisleTotalLengthKpi: document.getElementById("aisleTotalLengthKpi"),
  aisleTotalCamsKpi: document.getElementById("aisleTotalCamsKpi"),
  aisleError: document.getElementById("aisleError"),
  roomsYesBtn: document.getElementById("roomsYesBtn"),
  roomsNoBtn: document.getElementById("roomsNoBtn"),
  roomInputs: document.getElementById("roomInputs"),
  roomNameInput: document.getElementById("roomNameInput"),
  roomSizeSelect: document.getElementById("roomSizeSelect"),
  roomSizeHint: document.getElementById("roomSizeHint"),
  largeRoomCamsField: document.getElementById("largeRoomCamsField"),
  largeRoomCamsInput: document.getElementById("largeRoomCamsInput"),
  addRoomBtn: document.getElementById("addRoomBtn"),
  addedRoomsList: document.getElementById("addedRoomsList"),
  openAreaYesBtn: document.getElementById("openAreaYesBtn"),
  openAreaNoBtn: document.getElementById("openAreaNoBtn"),
  openAreaHint: document.getElementById("openAreaHint"),
  videoResolution: document.getElementById("videoResolution"),
  resolutionHint: document.getElementById("resolutionHint"),
  retentionDays: document.getElementById("retentionDays"),
  retentionPresetBtns: [...document.querySelectorAll(".retention-preset-btn")],
  calculateHddBtn: document.getElementById("calculateHddBtn"),
  calcStatusBanner: document.getElementById("calcStatusBanner"),
  hddCamCount: document.getElementById("hddCamCount"),
  hddDailyGb: document.getElementById("hddDailyGb"),
  hddRetentionSub: document.getElementById("hddRetentionSub"),
  hddMinTb: document.getElementById("hddMinTb"),
  hddRawGbSub: document.getElementById("hddRawGbSub"),
  warningsContainer: document.getElementById("warningsContainer"),
  kpiCameras: document.getElementById("kpiCameras"),
  kpiCameraSub: document.getElementById("kpiCameraSub"),
  kpiSwitches: document.getElementById("kpiSwitches"),
  kpiSwitchSub: document.getElementById("kpiSwitchSub"),
  kpiNvrs: document.getElementById("kpiNvrs"),
  kpiNvrSub: document.getElementById("kpiNvrSub"),
  kpiBomCost: document.getElementById("kpiBomCost"),
  kpiBomCostSub: document.getElementById("kpiBomCostSub"),
  cameraBreakdownList: document.getElementById("cameraBreakdownList"),
  infraBreakdownList: document.getElementById("infraBreakdownList"),
  bomCostBreakdownList: document.getElementById("bomCostBreakdownList"),
  downloadPdfBtn: document.getElementById("downloadPdfBtn"),
  printBomBtn: document.getElementById("printBomBtn"),
  resetBtn: document.getElementById("resetBtn"),
  a4PrintSheet: document.getElementById("a4PrintSheet"),
};

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSelectedCameraItem() {
  return (
    NIC_CATALOG.cameras.find((m) => m.itemType === state.cameraItemType) ||
    NIC_CATALOG.cameras[0]
  );
}

function getSelectedSwitchItem() {
  return (
    NIC_CATALOG.switches.find((m) => m.itemType === state.switchItemType) ||
    NIC_CATALOG.switches[0]
  );
}

function getSelectedNvrItem() {
  return (
    NIC_CATALOG.nvrs.find((m) => m.itemType === state.nvrItemType) ||
    NIC_CATALOG.nvrs[0]
  );
}

function populateItemTypeSelectors() {
  if (els.cameraItemTypeSelect) {
    els.cameraItemTypeSelect.innerHTML = NIC_CATALOG.cameras
      .map(
        (m) =>
          `<option value="${escapeHtml(m.itemType)}">${escapeHtml(m.itemType)}</option>`
      )
      .join("");
  }

  if (els.switchItemTypeSelect) {
    els.switchItemTypeSelect.innerHTML = NIC_CATALOG.switches
      .map(
        (m) =>
          `<option value="${escapeHtml(m.itemType)}">${escapeHtml(m.itemType)}</option>`
      )
      .join("");
  }

  if (els.nvrItemTypeSelect) {
    els.nvrItemTypeSelect.innerHTML = NIC_CATALOG.nvrs
      .map(
        (m) =>
          `<option value="${escapeHtml(m.itemType)}">${escapeHtml(m.itemType)}</option>`
      )
      .join("");
  }

  syncItemTypeSelectValues();
}

function syncItemTypeSelectValues() {
  if (els.cameraItemTypeSelect) {
    els.cameraItemTypeSelect.value = state.cameraItemType;
  }
  if (els.switchItemTypeSelect) {
    els.switchItemTypeSelect.value = state.switchItemType;
  }
  if (els.nvrItemTypeSelect) {
    els.nvrItemTypeSelect.value = state.nvrItemType;
  }
}

function parseNonNegInt(value, fallback = 0) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n) || n < 0) return fallback;
  return n;
}

function getCamsPerAisleByLength(lengthMeters) {
  const cleanLen = Math.max(0, Number(lengthMeters) || 0);
  if (cleanLen <= 0) return 0;
  return Math.ceil(cleanLen / CONFIG.aisleMetersPerCam);
}

function getComputedAisleGroups() {
  return state.aisleGroups.map((g, idx) => {
    const camsPerAisle = getCamsPerAisleByLength(g.lengthMeters);
    const groupCams = g.count * camsPerAisle;
    const groupLengthMeters = g.count * g.lengthMeters;
    return {
      ...g,
      groupNumber: idx + 1,
      camsPerAisle,
      groupCams,
      groupLengthMeters,
    };
  });
}

function addAisleGroupFromInputs() {
  const count = parseNonNegInt(els.aisleCountInput.value, 0);
  const lengthMeters = parseNonNegInt(els.aisleLengthMetersInput.value, 0);

  if (count < 1) {
    render("Count of Aisles must be at least 1.");
    return;
  }
  if (lengthMeters < 1) {
    render("Length of Aisles (m) must be at least 1 meter.");
    return;
  }

  state.aisleGroups.push({
    id: state.nextAisleGroupId++,
    count,
    lengthMeters,
  });
  calcNoticeText = "";
  render();
}

function removeAisleGroup(groupId) {
  state.aisleGroups = state.aisleGroups.filter((g) => g.id !== groupId);
  calcNoticeText = "";
  render();
}

function getCamerasForRoomSize(size, customCams = 1) {
  if (size === "small") return CONFIG.smallRoomCams;
  if (size === "medium") return CONFIG.mediumRoomCams;
  return Math.max(1, parseNonNegInt(customCams, 1));
}

function addRoomFromInputs() {
  const rawName = String(els.roomNameInput.value || "").trim();
  const size = els.roomSizeSelect.value;
  const customCams = parseNonNegInt(els.largeRoomCamsInput.value, 1);

  if (!rawName) {
    render("", "Please enter a Room Name before clicking Add.");
    return;
  }
  if (size === "large" && customCams < 1) {
    render("", "Cameras Required in Large Room must be at least 1.");
    return;
  }

  state.rooms.push({
    id: state.nextRoomId++,
    name: rawName,
    size,
    cameras: getCamerasForRoomSize(size, customCams),
  });

  els.roomNameInput.value = "";
  calcNoticeText = "";
  render();
}

function removeRoom(roomId) {
  state.rooms = state.rooms.filter((r) => r.id !== roomId);
  calcNoticeText = "";
  render();
}

function getResolutionInfo(resKey) {
  const preset = RESOLUTION_PRESETS[resKey] || RESOLUTION_PRESETS["1080x1920"];
  const totalPixels = preset.width * preset.height;
  const pixelScale = totalPixels / BASELINE_PIXELS;
  return {
    ...preset,
    totalPixels,
    pixelScale,
  };
}

function validateStep(stepNumber) {
  if (stepNumber === 1) {
    const sw = getSelectedSwitchItem();
    const nvr = getSelectedNvrItem();
    if (!sw || sw.ports < 2) {
      return {
        ok: false,
        message: "Selected PoE switch item type must have at least 2 ports.",
      };
    }
    if (!nvr || nvr.channels < 1) {
      return {
        ok: false,
        message: "Selected NVR item type must have at least 1 channel.",
      };
    }
    return { ok: true, message: "" };
  }

  if (stepNumber === 2) {
    if (state.totalAreaSqft < 100) {
      return {
        ok: false,
        message: "Total warehouse area must be at least 100 sq. ft.",
      };
    }
    return { ok: true, message: "" };
  }

  if (stepNumber === 5) {
    if (state.retentionDays < 1 || state.retentionDays > 365) {
      return {
        ok: false,
        message: "Recording retention must be between 1 and 365 days.",
      };
    }
    return { ok: true, message: "" };
  }

  return { ok: true, message: "" };
}

function getNvrRequirement(totalCameras, nvrItem) {
  const validChannels = Math.max(1, nvrItem.channels || 16);
  if (totalCameras <= 0) {
    return {
      item: nvrItem,
      count: 0,
      channels: validChannels,
      totalCapacity: 0,
      spareChannels: 0,
    };
  }
  const count = Math.ceil(totalCameras / validChannels);
  const totalCapacity = count * validChannels;
  const spareChannels = Math.max(0, totalCapacity - totalCameras);
  return {
    item: nvrItem,
    count,
    channels: validChannels,
    totalCapacity,
    spareChannels,
  };
}

function getPortReservations(totalCameras, candidateSwitches) {
  const nvrPortsPerSwitch = totalCameras > 32 ? 2 : 1;
  const routerPortsUsed = totalCameras > 8 || candidateSwitches > 1 ? 1 : 0;
  return { nvrPortsPerSwitch, routerPortsUsed };
}

function calculateHddRequirement(totalCameras) {
  const resInfo = getResolutionInfo(state.videoResolution);
  const fps = CONFIG.defaultFps;
  const baseBitrateKbps = CONFIG.defaultBitrateKbps;
  const retentionDays = Math.max(1, state.retentionDays);

  // Scale bitrate by resolution pixel ratio relative to 1080x1920 (2MP)
  const effectiveBitratePerCamKbps = baseBitrateKbps * resInfo.pixelScale;
  const effectiveBitratePerCamMbps = effectiveBitratePerCamKbps / 1000;
  const totalEffectiveMbps = effectiveBitratePerCamMbps * totalCameras;

  const gbPerDayPerCam = effectiveBitratePerCamMbps * 10.8;
  const dailyGb = gbPerDayPerCam * totalCameras;
  const rawRetentionGb = dailyGb * retentionDays;
  const minRequiredGb = rawRetentionGb * CONFIG.storageOverheadFactor;
  const minRequiredTb = minRequiredGb / 1000;

  return {
    resolution: state.videoResolution,
    resolutionLabel: resInfo.label,
    mpLabel: resInfo.mpLabel,
    pixelScale: resInfo.pixelScale,
    fps,
    bitrateKbps: Math.round(effectiveBitratePerCamKbps),
    codecLabel: "H.265",
    effectiveBitratePerCamMbps,
    totalEffectiveMbps,
    retentionDays,
    dailyGb,
    rawRetentionGb,
    minRequiredGb,
    minRequiredTb,
  };
}

function calculateSetup() {
  const cameraItem = getSelectedCameraItem();
  const switchItem = getSelectedSwitchItem();
  const nvrItem = getSelectedNvrItem();
  const camWatts = cameraItem.watts || CONFIG.defaultCameraWatts;

  const gateCams = state.totalGates * state.camsPerGate;
  const dockCams = state.totalDocks * state.camsPerDock;
  const tableCams = state.totalTables * state.camsPerTable;

  const palletSets =
    state.palletAreaSqft > 0
      ? Math.ceil(state.palletAreaSqft / CONFIG.palletAreaSqftPerSet)
      : 0;
  const palletCams = palletSets * CONFIG.camsPerPalletSet;

  const computedAisleGroups = getComputedAisleGroups();
  const totalAisles = computedAisleGroups.reduce((sum, g) => sum + g.count, 0);
  const totalAisleLengthMeters = computedAisleGroups.reduce(
    (sum, g) => sum + g.groupLengthMeters,
    0
  );
  const totalAisleCams = computedAisleGroups.reduce(
    (sum, g) => sum + g.groupCams,
    0
  );

  const activeRooms = state.hasRooms ? state.rooms : [];
  const activeRoomCount = activeRooms.length;
  const totalRoomCams = activeRooms.reduce((sum, r) => sum + r.cameras, 0);

  const dedicatedZones =
    state.totalGates +
    state.totalDocks +
    state.totalTables +
    palletSets +
    totalAisles +
    activeRoomCount;

  const remainingOpenSqft = Math.max(
    0,
    state.totalAreaSqft -
      state.palletAreaSqft -
      dedicatedZones * CONFIG.dedicatedZoneSqft
  );
  const openAreaCams =
    state.includeOpenAreaCams && remainingOpenSqft > 0
      ? Math.ceil(remainingOpenSqft / CONFIG.openAreaSqftPerCam)
      : 0;

  const totalCameras =
    gateCams +
    dockCams +
    tableCams +
    palletCams +
    totalAisleCams +
    totalRoomCams +
    openAreaCams;

  const fovRad = (cameraItem.fovDeg * Math.PI) / 180;
  const horizontalWidthFt =
    2 * CONFIG.effectiveViewFt * Math.tan(fovRad / 2);

  const poePortSize = Math.max(2, switchItem.ports);
  const poeBudgetWatts = switchItem.poeBudgetWatts;
  const maxCamsByPower = Math.floor(poeBudgetWatts / camWatts);
  const baseUsablePorts = Math.min(poePortSize, maxCamsByPower);

  let totalSwitches = 0;
  let nvrPortsPerSwitch = 1;
  let routerPortsUsed = 0;
  let portAllocationError = "";

  if (totalCameras > 0) {
    let candidate = 1;
    let allocated = false;
    while (candidate <= 500) {
      const res = getPortReservations(totalCameras, candidate);
      nvrPortsPerSwitch = res.nvrPortsPerSwitch;
      routerPortsUsed = res.routerPortsUsed;

      if (baseUsablePorts <= nvrPortsPerSwitch) {
        portAllocationError = `"${switchItem.itemType}" (${baseUsablePorts} usable PoE cam ports) leaves too few ports after reserving ${nvrPortsPerSwitch} NVR port(s). Choose a higher-port switch item type.`;
        break;
      }

      const totalReserved = candidate * nvrPortsPerSwitch + routerPortsUsed;
      const availableCamPorts = candidate * baseUsablePorts - totalReserved;
      if (availableCamPorts >= totalCameras) {
        totalSwitches = candidate;
        allocated = true;
        break;
      }
      candidate += 1;
    }
    if (!allocated && !portAllocationError) {
      portAllocationError = "Unable to allocate switch ports within limits.";
    }
  }

  const nvr = getNvrRequirement(totalCameras, nvrItem);
  const totalSwitchPorts = totalSwitches * poePortSize;
  const usedReservedPorts =
    totalSwitches > 0 ? totalSwitches * nvrPortsPerSwitch + routerPortsUsed : 0;
  const freePorts = Math.max(0, totalSwitchPorts - totalCameras - usedReservedPorts);

  const sideFt = Math.sqrt(Math.max(100, state.totalAreaSqft));
  const aisleDetourFactor =
    1 + Math.min(0.25, (totalAisles + palletSets) * 0.025);
  const avgHorizontalRunFt = sideFt * 0.95 * aisleDetourFactor;
  const verticalDropFt = CONFIG.mountHeightFt * 2;
  const avgRunPerCamFt = (avgHorizontalRunFt + verticalDropFt) * 1.35;

  const trunkUplinkFt = totalSwitches * 35 + routerPortsUsed * 25;
  const runCableFt =
    totalCameras > 0 ? totalCameras * avgRunPerCamFt + trunkUplinkFt : 0;
  const runCableM = totalCameras > 0 ? Math.ceil(runCableFt * 0.3048) : 0;

  const spareBlocks = Math.ceil(Math.max(100, state.totalAreaSqft) / 500);
  const spareCableM = spareBlocks * CONFIG.spareMetersPer500Sqft;
  const spareCableFt = Math.ceil(spareCableM / 0.3048);

  const totalCableM = runCableM + spareCableM;
  const totalCableFt = Math.ceil(runCableFt) + spareCableFt;
  const cat6Boxes = Math.ceil(totalCableM / CONFIG.cat6BoxMeters);
  const avgActiveRunM = totalCameras > 0 ? runCableM / totalCameras : 0;

  const hdd = calculateHddRequirement(totalCameras);

  const hdd8TbItem =
    NIC_CATALOG.hdds.find((h) => h.capacityTb === 8) || NIC_CATALOG.hdds[0];
  const hddCapacityTb = 8;
  const hddUnitsNeeded =
    totalCameras > 0 && hdd.minRequiredTb > 0
      ? Math.max(1, Math.ceil(hdd.minRequiredTb / hddCapacityTb))
      : 0;

  const sfpModulesCount = totalSwitches;
  const lcToLcCableCount = totalSwitches;
  const sfpUnitCost = NIC_CATALOG.accessories.sfpModule.roundUpCost;
  const lcToLcUnitCost = NIC_CATALOG.accessories.lcToLcCable.roundUpCost;

  const cameraCost = totalCameras * cameraItem.roundUpCost;
  const switchCost = totalSwitches * switchItem.roundUpCost;
  const nvrCost = nvr.count * nvrItem.roundUpCost;
  const hddCost = hddUnitsNeeded * hdd8TbItem.roundUpCost;
  const sfpCost = sfpModulesCount * sfpUnitCost;
  const lcToLcCost = lcToLcCableCount * lcToLcUnitCost;
  const totalHardwareCost =
    cameraCost + switchCost + nvrCost + hddCost + sfpCost + lcToLcCost;

  return {
    cameraItem,
    switchItem,
    nvrItem,
    hdd8TbItem,
    hddUnitsNeeded,
    sfpModulesCount,
    lcToLcCableCount,
    sfpUnitCost,
    lcToLcUnitCost,
    camWatts,
    gateCams,
    dockCams,
    tableCams,
    palletSets,
    palletCams,
    computedAisleGroups,
    totalAisles,
    totalAisleLengthMeters,
    totalAisleCams,
    activeRooms,
    activeRoomCount,
    totalRoomCams,
    remainingOpenSqft,
    openAreaCams,
    totalCameras,
    horizontalWidthFt,
    poePortSize,
    poeBudgetWatts,
    maxCamsByPower,
    totalSwitches,
    nvrPortsPerSwitch,
    routerPortsUsed,
    totalSwitchPorts,
    usedReservedPorts,
    freePorts,
    portAllocationError,
    nvr,
    runCableM,
    spareBlocks,
    spareCableM,
    totalCableM,
    totalCableFt,
    cat6Boxes,
    avgActiveRunM,
    hdd,
    cameraCost,
    switchCost,
    nvrCost,
    hddCost,
    sfpCost,
    lcToLcCost,
    totalHardwareCost,
  };
}

function setStep(stepNumber) {
  const clamped = Math.max(1, Math.min(TOTAL_STEPS, stepNumber));
  if (clamped > state.highestUnlockedStep) {
    return;
  }

  state.currentStep = clamped;
  if (els.prevBtn) els.prevBtn.disabled = clamped === 1;
  if (els.stepIndicator) {
    els.stepIndicator.textContent = `Step ${clamped} of ${TOTAL_STEPS}`;
  }
  if (els.nextBtn) {
    els.nextBtn.textContent =
      clamped === TOTAL_STEPS ? "Finish & Reset" : "Next Step";
  }

  render();
}

function advanceStep() {
  if (state.currentStep === TOTAL_STEPS) {
    resetCalculator();
    return;
  }

  const check = validateStep(state.currentStep);
  if (!check.ok) {
    render(check.message);
    return;
  }

  const nextStep = state.currentStep + 1;
  state.highestUnlockedStep = Math.max(state.highestUnlockedStep, nextStep);
  state.currentStep = nextStep;
  if (els.prevBtn) els.prevBtn.disabled = state.currentStep === 1;
  if (els.stepIndicator) {
    els.stepIndicator.textContent = `Step ${state.currentStep} of ${TOTAL_STEPS}`;
  }
  if (els.nextBtn) {
    els.nextBtn.textContent =
      state.currentStep === TOTAL_STEPS ? "Finish & Reset" : "Next Step";
  }
  render();
}

function resetCalculator() {
  state = {
    ...DEFAULT_STATE,
    aisleGroups: createDefaultAisleGroups(),
    rooms: createDefaultRooms(),
  };
  calcNoticeText = "";
  syncItemTypeSelectValues();
  if (els.camsPerGate) els.camsPerGate.value = String(state.camsPerGate);
  if (els.camsPerDock) els.camsPerDock.value = String(state.camsPerDock);
  if (els.camsPerTable) els.camsPerTable.value = String(state.camsPerTable);
  if (els.totalAreaSqft) els.totalAreaSqft.value = String(state.totalAreaSqft);
  if (els.palletAreaSqft) els.palletAreaSqft.value = String(state.palletAreaSqft);
  if (els.totalGates) els.totalGates.value = String(state.totalGates);
  if (els.totalDocks) els.totalDocks.value = String(state.totalDocks);
  if (els.totalTables) els.totalTables.value = String(state.totalTables);
  if (els.aisleCountInput) els.aisleCountInput.value = "1";
  if (els.aisleLengthMetersInput) els.aisleLengthMetersInput.value = "30";
  if (els.roomNameInput) els.roomNameInput.value = "";
  if (els.roomSizeSelect) els.roomSizeSelect.value = "small";
  if (els.largeRoomCamsInput) els.largeRoomCamsInput.value = "3";
  if (els.videoResolution) els.videoResolution.value = state.videoResolution;
  if (els.retentionDays) els.retentionDays.value = String(state.retentionDays);

  if (els.prevBtn) els.prevBtn.disabled = true;
  if (els.stepIndicator) {
    els.stepIndicator.textContent = `Step 1 of ${TOTAL_STEPS}`;
  }
  if (els.nextBtn) els.nextBtn.textContent = "Next Step";
  render();
}

function buildBomRowsData(calc) {
  const { cameraItem, switchItem, nvrItem } = calc;

  const roomSummaryLabel =
    calc.activeRoomCount > 0
      ? `${calc.totalRoomCams} (${calc.activeRoomCount} room(s))`
      : "0";

  const camRows = [
    ["Camera Item Type", `${cameraItem.itemType} (${cameraItem.focalLength})`],
    ["Gates", `${calc.gateCams} (${state.totalGates} × ${state.camsPerGate})`],
    ["Docks", `${calc.dockCams} (${state.totalDocks} × ${state.camsPerDock})`],
    [
      "Packing Tables",
      `${calc.tableCams} (${state.totalTables} × ${state.camsPerTable})`,
    ],
    [
      "Pallet Area",
      `${calc.palletCams} (${state.palletAreaSqft.toLocaleString()} sq. ft. → ${calc.palletSets} × ${CONFIG.camsPerPalletSet})`,
    ],
    [
      "Aisles (1 cam / 15 m)",
      `${calc.totalAisleCams} (${calc.totalAisles} aisle(s), ${calc.totalAisleLengthMeters} m total)`,
    ],
    ["Rooms (S/M/L)", roomSummaryLabel],
    ["Open Floor Area", `${calc.openAreaCams}`],
  ];

  const infraRows = [
    ["PoE Switches", `${calc.totalSwitches} (${switchItem.itemType})`],
    ["NVRs", `${calc.nvr.count} (${nvrItem.itemType})`],
    ["8TB HDDs", `${calc.hddUnitsNeeded} unit(s)`],
    ["SFP Modules", `${calc.sfpModulesCount} unit(s) (1 / switch)`],
    ["Total Cat6 Cable", `${calc.totalCableM.toLocaleString()} m`],
    ["LC to LC Cable", `${calc.lcToLcCableCount} unit(s)`],
  ];

  const costRows = [
    [
      `Cameras — ${cameraItem.itemType} (${calc.totalCameras} × ${formatInr(cameraItem.roundUpCost)})`,
      formatInr(calc.cameraCost),
    ],
    [
      `PoE Switches — ${switchItem.itemType} (${calc.totalSwitches} × ${formatInr(switchItem.roundUpCost)})`,
      formatInr(calc.switchCost),
    ],
    [
      `NVRs — ${nvrItem.itemType} (${calc.nvr.count} × ${formatInr(nvrItem.roundUpCost)})`,
      formatInr(calc.nvrCost),
    ],
    [
      `8TB HDDs — ${hdd8TbLabel(calc.hdd8TbItem)} (${calc.hddUnitsNeeded} × ${formatInr(calc.hdd8TbItem.roundUpCost)})`,
      formatInr(calc.hddCost),
    ],
    [
      `SFP Modules (${calc.sfpModulesCount} × ${formatInr(calc.sfpUnitCost)})`,
      formatInr(calc.sfpCost),
    ],
    [
      `LC to LC Cable (${calc.lcToLcCableCount} × ${formatInr(calc.lcToLcUnitCost)})`,
      formatInr(calc.lcToLcCost),
    ],
    [
      "Total Estimated Hardware Cost (Round up cost)",
      formatInr(calc.totalHardwareCost),
    ],
  ];

  return { camRows, infraRows, costRows };
}

function hdd8TbLabel(hddItem) {
  return hddItem && hddItem.itemType ? hddItem.itemType : "8 TB HDD";
}

function buildBomHtmlReport(calc, camRows, infraRows, costRows) {
  const { cameraItem, switchItem, nvrItem, hdd } = calc;

  const renderRows = (rows, highlightLast = false) =>
    rows
      .map(
        ([label, val], idx) =>
          `<tr class="${highlightLast && idx === rows.length - 1 ? "total-row" : ""}"><td>${escapeHtml(label)}</td><td><strong>${escapeHtml(val)}</strong></td></tr>`
      )
      .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Warehouse CCTV BOM — A4</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; width: 190mm; margin: 0 auto; color: #111827; }
    h1 { margin: 0 0 4px; font-size: 18px; }
    .meta { color: #4b5563; font-size: 12px; margin-bottom: 12px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
    .kpi { border: 1px solid #d1d5db; border-top: 3px solid #dc2626; padding: 8px; border-radius: 4px; }
    .kpi span { display: block; font-size: 10px; color: #4b5563; text-transform: uppercase; }
    .kpi strong { font-size: 16px; }
    .models { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; padding: 8px; margin-bottom: 12px; background: #f3f4f6; border-radius: 4px; font-size: 11px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
    .box { border: 1px solid #d1d5db; padding: 10px; border-radius: 4px; }
    .box h2 { margin: 0 0 6px; font-size: 13px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    td { padding: 4px; border-bottom: 1px solid #f3f4f6; }
    td:last-child { text-align: right; }
    .total-row td { border-top: 1.5px solid #111827; border-bottom: none; padding-top: 6px; }
  </style>
</head>
<body>
  <h1>Warehouse CCTV Infrastructure Bill of Materials</h1>
  <div class="meta">Area: ${state.totalAreaSqft.toLocaleString()} sq. ft. · Retention: ${hdd.retentionDays}d · Resolution: ${escapeHtml(hdd.resolutionLabel)}</div>
  <div class="kpis">
    <div class="kpi"><span>Total Cameras</span><strong>${calc.totalCameras}</strong></div>
    <div class="kpi"><span>PoE Switches</span><strong>${calc.totalSwitches}</strong></div>
    <div class="kpi"><span>NVRs</span><strong>${calc.nvr.count}</strong></div>
    <div class="kpi"><span>Est. BOM Cost</span><strong>${escapeHtml(formatInr(calc.totalHardwareCost))}</strong></div>
  </div>
  <div class="models">
    <span><strong>Camera:</strong> ${escapeHtml(cameraItem.itemType)}</span>
    <span><strong>Switch:</strong> ${escapeHtml(switchItem.itemType)}</span>
    <span><strong>NVR:</strong> ${escapeHtml(nvrItem.itemType)}</span>
    <span><strong>HDD:</strong> ${calc.hddUnitsNeeded} × 8TB (${hdd.minRequiredTb.toFixed(2)} TB min)</span>
  </div>
  <div class="grid">
    <div class="box"><h2>Camera Breakdown by Zone</h2><table><tbody>${renderRows(camRows)}</tbody></table></div>
    <div class="box"><h2>Switch, NVR, HDD &amp; Cable Breakdown</h2><table><tbody>${renderRows(infraRows)}</tbody></table></div>
  </div>
  <div class="box"><h2>BOM Costing Summary (Round Up Cost — NIC Data)</h2><table><tbody>${renderRows(costRows, true)}</tbody></table></div>
</body>
</html>`;
}

function downloadBomReport() {
  const calc = calculateSetup();
  const { camRows, infraRows, costRows } = buildBomRowsData(calc);
  const html = buildBomHtmlReport(calc, camRows, infraRows, costRows);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Warehouse-CCTV-BOM-A4.html";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function renderA4Sheet(calc, camRows, infraRows, costRows) {
  if (!els.a4PrintSheet) return;
  const { cameraItem, switchItem, nvrItem, hdd } = calc;

  const camHtml = camRows
    .map(
      ([label, val]) =>
        `<tr><td>${escapeHtml(label)}</td><td><strong>${escapeHtml(val)}</strong></td></tr>`
    )
    .join("");

  const infraHtml = infraRows
    .map(
      ([label, val]) =>
        `<tr><td>${escapeHtml(label)}</td><td><strong>${escapeHtml(val)}</strong></td></tr>`
    )
    .join("");

  const costHtml = costRows
    .map(
      ([label, val], index) =>
        `<tr class="${index === costRows.length - 1 ? "a4-total-row" : ""}"><td>${escapeHtml(label)}</td><td><strong>${escapeHtml(val)}</strong></td></tr>`
    )
    .join("");

  els.a4PrintSheet.innerHTML = `
    <div class="a4-header">
      <div>
        <p class="a4-kicker">Warehouse CCTV &amp; Network Bill of Materials</p>
        <h2>CCTV Infrastructure BOM — Single-Page A4 Summary</h2>
      </div>
      <div class="a4-meta">
        <span>Area: ${state.totalAreaSqft.toLocaleString()} sq. ft.</span>
        <span>Retention: ${hdd.retentionDays}d · ${escapeHtml(hdd.resolutionLabel)}</span>
      </div>
    </div>

    <div class="a4-kpis">
      <div class="a4-kpi"><span>Total Cameras</span><strong>${calc.totalCameras}</strong></div>
      <div class="a4-kpi"><span>PoE Switches</span><strong>${calc.totalSwitches}</strong></div>
      <div class="a4-kpi"><span>NVRs</span><strong>${calc.nvr.count}</strong></div>
      <div class="a4-kpi"><span>Est. BOM Cost</span><strong>${escapeHtml(formatInr(calc.totalHardwareCost))}</strong></div>
    </div>

    <div class="a4-models">
      <span><strong>Camera:</strong> ${escapeHtml(cameraItem.itemType)}</span>
      <span><strong>Switch:</strong> ${escapeHtml(switchItem.itemType)}</span>
      <span><strong>NVR:</strong> ${escapeHtml(nvrItem.itemType)}</span>
      <span><strong>HDD:</strong> ${calc.hddUnitsNeeded} × 8TB (${hdd.minRequiredTb.toFixed(2)} TB min)</span>
    </div>

    <div class="a4-grid-2">
      <div class="a4-box">
        <h3>Camera Breakdown by Zone</h3>
        <table class="a4-table"><tbody>${camHtml}</tbody></table>
      </div>
      <div class="a4-box">
        <h3>Switch, NVR, HDD &amp; Cable Breakdown</h3>
        <table class="a4-table"><tbody>${infraHtml}</tbody></table>
      </div>
    </div>

    <div class="a4-box a4-cost-box">
      <h3>BOM Costing Summary (Round Up Cost — NIC Data)</h3>
      <table class="a4-table"><tbody>${costHtml}</tbody></table>
    </div>
  `;
}

function triggerSinglePageA4Print() {
  setStep(6);
  const prevTitle = document.title;
  document.title = "Warehouse-CCTV-BOM-A4";
  window.print();
  setTimeout(() => {
    document.title = prevTitle;
  }, 500);
}

function render(forcedErrorMessage = "", step4ErrorMessage = "") {
  els.stepTabs.forEach((tab) => {
    const stepNum = Number(tab.dataset.step);
    const isUnlocked = stepNum <= state.highestUnlockedStep;
    tab.disabled = !isUnlocked;
    tab.classList.toggle("locked", !isUnlocked);
    tab.classList.toggle("active", stepNum === state.currentStep);
  });

  els.stepPages.forEach((page) => {
    page.classList.toggle(
      "active",
      Number(page.dataset.stepPage) === state.currentStep
    );
  });

  const s1Check = validateStep(1);
  if (els.step1Error) {
    els.step1Error.textContent =
      state.currentStep === 1 && forcedErrorMessage
        ? forcedErrorMessage
        : s1Check.message;
    els.step1Error.classList.toggle(
      "hidden",
      !(state.currentStep === 1 && forcedErrorMessage) && s1Check.ok
    );
  }

  const s2Check = validateStep(2);
  if (els.step2Error) {
    els.step2Error.textContent =
      state.currentStep === 2 && forcedErrorMessage
        ? forcedErrorMessage
        : s2Check.message;
    els.step2Error.classList.toggle(
      "hidden",
      !(state.currentStep === 2 && forcedErrorMessage) && s2Check.ok
    );
  }

  const previewLength = els.aisleLengthMetersInput
    ? parseNonNegInt(els.aisleLengthMetersInput.value, 0)
    : 0;
  const previewCamsPerAisle = getCamsPerAisleByLength(previewLength);
  if (els.aisleLengthPreview) {
    els.aisleLengthPreview.textContent = `${previewLength} m → ${previewCamsPerAisle} camera(s) per aisle (1 cam / ${CONFIG.aisleMetersPerCam} m)`;
  }

  if (els.aisleError) {
    els.aisleError.textContent =
      state.currentStep === 3 && forcedErrorMessage ? forcedErrorMessage : "";
    els.aisleError.classList.toggle(
      "hidden",
      !(state.currentStep === 3 && forcedErrorMessage)
    );
  }

  const selectedRoomSize = els.roomSizeSelect ? els.roomSizeSelect.value : "small";
  const isLargeRoom = selectedRoomSize === "large";
  if (els.largeRoomCamsField) {
    els.largeRoomCamsField.classList.toggle("hidden", !isLargeRoom);
  }
  if (els.roomSizeHint) {
    if (selectedRoomSize === "small") {
      els.roomSizeHint.textContent = `Small room assigns ${CONFIG.smallRoomCams} camera automatically`;
    } else if (selectedRoomSize === "medium") {
      els.roomSizeHint.textContent = `Medium room assigns ${CONFIG.mediumRoomCams} cameras automatically`;
    } else {
      els.roomSizeHint.textContent = "Large room uses custom camera count below";
    }
  }

  if (els.step4Error) {
    els.step4Error.textContent = step4ErrorMessage;
    els.step4Error.classList.toggle("hidden", !step4ErrorMessage);
  }

  const s5Check = validateStep(5);
  if (els.step5Error) {
    els.step5Error.textContent =
      state.currentStep === 5 && forcedErrorMessage
        ? forcedErrorMessage
        : s5Check.message;
    els.step5Error.classList.toggle(
      "hidden",
      !(state.currentStep === 5 && forcedErrorMessage) && s5Check.ok
    );
  }

  if (els.roomsYesBtn) els.roomsYesBtn.classList.toggle("active", state.hasRooms);
  if (els.roomsNoBtn) els.roomsNoBtn.classList.toggle("active", !state.hasRooms);
  if (els.roomInputs) els.roomInputs.classList.toggle("hidden", !state.hasRooms);

  if (els.openAreaYesBtn) {
    els.openAreaYesBtn.classList.toggle("active", state.includeOpenAreaCams);
  }
  if (els.openAreaNoBtn) {
    els.openAreaNoBtn.classList.toggle("active", !state.includeOpenAreaCams);
  }

  if (els.calcStatusBanner) {
    els.calcStatusBanner.textContent = calcNoticeText;
    els.calcStatusBanner.classList.toggle("hidden", !calcNoticeText);
  }

  els.retentionPresetBtns.forEach((btn) => {
    btn.classList.toggle(
      "active",
      Number(btn.dataset.days) === state.retentionDays
    );
  });

  const calc = calculateSetup();
  const { hdd, cameraItem, switchItem, nvrItem } = calc;

  if (els.aisleGroupsList) {
    if (calc.computedAisleGroups.length === 0) {
      els.aisleGroupsList.innerHTML =
        "<li><span>No aisle groups added yet</span><strong>0 cameras</strong></li>";
    } else {
      els.aisleGroupsList.innerHTML = calc.computedAisleGroups
        .map(
          (g) =>
            `<li><span>Group ${g.groupNumber}: ${g.count} aisle(s) × ${g.lengthMeters} m (${g.camsPerAisle} cam/aisle)</span><strong>${g.groupCams} cam(s) <button type="button" class="btn btn-ghost" data-remove-aisle-group="${g.id}">Remove</button></strong></li>`
        )
        .join("");
    }
  }

  if (els.aisleTotalCountKpi) els.aisleTotalCountKpi.textContent = `${calc.totalAisles}`;
  if (els.aisleTotalLengthKpi) {
    els.aisleTotalLengthKpi.textContent = `${calc.totalAisleLengthMeters.toLocaleString()} m`;
  }
  if (els.aisleTotalCamsKpi) els.aisleTotalCamsKpi.textContent = `${calc.totalAisleCams}`;

  if (els.addedRoomsList) {
    if (state.rooms.length === 0) {
      els.addedRoomsList.innerHTML =
        "<li><span>No rooms added yet</span><strong>0 cameras</strong></li>";
    } else {
      els.addedRoomsList.innerHTML = state.rooms
        .map((r) => {
          const sizeLabel = r.size.charAt(0).toUpperCase() + r.size.slice(1);
          const camText = r.cameras === 1 ? "1 cam" : `${r.cameras} cams`;
          return `<li><span>${escapeHtml(r.name)} — <strong>${sizeLabel}</strong></span><strong>${camText} <button type="button" class="btn btn-ghost" data-remove-room="${r.id}">Remove</button></strong></li>`;
        })
        .join("");
    }
  }

  if (els.cameraItemTypeHint) {
    els.cameraItemTypeHint.textContent = `${cameraItem.make} · ${cameraItem.fovDeg}° FoV · ${formatInr(cameraItem.roundUpCost)}`;
  }
  if (els.switchItemTypeHint) {
    els.switchItemTypeHint.textContent = `${switchItem.make} · ${calc.poePortSize} ports · ${calc.poeBudgetWatts}W PoE budget (up to ${calc.maxCamsByPower} cams at ${calc.camWatts}W)`;
  }
  if (els.nvrItemTypeHint) {
    els.nvrItemTypeHint.textContent = `${nvrItem.make} · ${calc.nvr.channels} channels · ${nvrItem.sataBays} SATA bays`;
  }

  if (els.palletAreaHint) {
    els.palletAreaHint.textContent = `${state.palletAreaSqft.toLocaleString()} sq. ft. → ${calc.palletSets} set(s) × ${CONFIG.camsPerPalletSet} cameras = ${calc.palletCams} camera(s) (${CONFIG.palletAreaSqftPerSet.toLocaleString()} sq. ft./set)`;
  }
  if (els.sparePreview) {
    els.sparePreview.textContent = `Spare cable allowance: ${calc.spareCableM}m (${calc.spareBlocks} × 50m per 500 sq. ft.)`;
  }
  if (els.openAreaHint) {
    els.openAreaHint.textContent = `~${Math.round(calc.remainingOpenSqft).toLocaleString()} sq. ft. remaining outside dedicated zones (~${calc.openAreaCams} cam at ${CONFIG.openAreaSqftPerCam} sq. ft./cam).`;
  }

  if (els.resolutionHint) {
    els.resolutionHint.textContent = `${hdd.resolutionLabel} · ${hdd.fps} FPS · ${hdd.bitrateKbps} kbps · ${hdd.codecLabel}`;
  }
  if (els.hddCamCount) els.hddCamCount.textContent = `${calc.totalCameras}`;
  if (els.hddDailyGb) els.hddDailyGb.textContent = `${hdd.dailyGb.toFixed(1)} GB/day`;
  if (els.hddRetentionSub) {
    els.hddRetentionSub.textContent = `24/7 over ${hdd.retentionDays} day(s)`;
  }
  if (els.hddMinTb) els.hddMinTb.textContent = `${hdd.minRequiredTb.toFixed(2)} TB`;
  if (els.hddRawGbSub) {
    els.hddRawGbSub.textContent = `${Math.ceil(hdd.minRequiredGb).toLocaleString()} GB w/ 15% overhead`;
  }

  const warnings = [];
  if (calc.portAllocationError) {
    warnings.push(calc.portAllocationError);
  }
  if (calc.maxCamsByPower < calc.poePortSize && calc.totalCameras > 0) {
    warnings.push(
      `PoE Power Cap: Each "${switchItem.itemType}" switch has a ${calc.poeBudgetWatts}W budget, supporting up to ${calc.maxCamsByPower} cameras at ${calc.camWatts}W each.`
    );
  }
  if (calc.avgActiveRunM > CONFIG.maxEthernetMeters && calc.totalCameras > 0) {
    warnings.push(
      `Cable Distance Notice: Average active run is ${calc.avgActiveRunM.toFixed(1)}m (above the standard 90m Cat6 limit). Consider placing switches closer to zones or enabling 250m Extend Mode.`
    );
  }
  if (hdd.totalEffectiveMbps > 200 && calc.totalCameras > 0) {
    warnings.push(
      `NVR & Storage Throughput Notice: Total recording stream is ${hdd.totalEffectiveMbps.toFixed(1)} Mbps—verify NVR incoming bandwidth and surveillance-grade HDD capacity.`
    );
  }

  if (els.warningsContainer) {
    els.warningsContainer.innerHTML = warnings
      .map((msg) => `<div class="alert alert-warn">${escapeHtml(msg)}</div>`)
      .join("");
  }

  if (els.kpiCameras) els.kpiCameras.textContent = `${calc.totalCameras}`;
  if (els.kpiCameraSub) {
    els.kpiCameraSub.textContent = `${cameraItem.itemType} (${cameraItem.focalLength})`;
  }
  if (els.kpiSwitches) els.kpiSwitches.textContent = `${calc.totalSwitches}`;
  if (els.kpiSwitchSub) {
    els.kpiSwitchSub.textContent = `${switchItem.itemType} (${calc.poePortSize}-Port)`;
  }
  if (els.kpiNvrs) els.kpiNvrs.textContent = `${calc.nvr.count}`;
  if (els.kpiNvrSub) {
    els.kpiNvrSub.textContent =
      calc.nvr.count > 0
        ? `${nvrItem.itemType} (${calc.nvr.spareChannels} spare ch)`
        : `${nvrItem.itemType} (0 cams)`;
  }
  if (els.kpiBomCost) els.kpiBomCost.textContent = formatInr(calc.totalHardwareCost);
  if (els.kpiBomCostSub) els.kpiBomCostSub.textContent = "NIC data · Round up cost";

  const { camRows, infraRows, costRows } = buildBomRowsData(calc);

  if (els.cameraBreakdownList) {
    els.cameraBreakdownList.innerHTML = camRows
      .map(
        ([label, val]) =>
          `<li><span>${escapeHtml(label)}</span><strong>${escapeHtml(val)}</strong></li>`
      )
      .join("");
  }

  if (els.infraBreakdownList) {
    els.infraBreakdownList.innerHTML = infraRows
      .map(
        ([label, val]) =>
          `<li><span>${escapeHtml(label)}</span><strong>${escapeHtml(val)}</strong></li>`
      )
      .join("");
  }

  if (els.bomCostBreakdownList) {
    els.bomCostBreakdownList.innerHTML = costRows
      .map(
        ([label, val]) =>
          `<li><span>${escapeHtml(label)}</span><strong>${escapeHtml(val)}</strong></li>`
      )
      .join("");
  }

  renderA4Sheet(calc, camRows, infraRows, costRows);
}

function bindEvents() {
  els.stepTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetStep = Number(tab.dataset.step);
      if (targetStep <= state.highestUnlockedStep) {
        setStep(targetStep);
      }
    });
  });

  if (els.prevBtn) {
    els.prevBtn.addEventListener("click", () => setStep(state.currentStep - 1));
  }
  if (els.nextBtn) {
    els.nextBtn.addEventListener("click", advanceStep);
  }

  if (els.addAisleGroupBtn) {
    els.addAisleGroupBtn.addEventListener("click", addAisleGroupFromInputs);
  }
  if (els.aisleLengthMetersInput) {
    els.aisleLengthMetersInput.addEventListener("input", () => render());
  }

  if (els.aisleGroupsList) {
    els.aisleGroupsList.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-aisle-group]");
      if (!btn) return;
      removeAisleGroup(Number(btn.dataset.removeAisleGroup));
    });
  }

  if (els.roomSizeSelect) {
    els.roomSizeSelect.addEventListener("change", () => render());
  }
  if (els.addRoomBtn) {
    els.addRoomBtn.addEventListener("click", addRoomFromInputs);
  }

  if (els.addedRoomsList) {
    els.addedRoomsList.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-room]");
      if (!btn) return;
      removeRoom(Number(btn.dataset.removeRoom));
    });
  }

  if (els.cameraItemTypeSelect) {
    els.cameraItemTypeSelect.addEventListener("change", () => {
      state.cameraItemType = els.cameraItemTypeSelect.value;
      render();
    });
  }

  if (els.switchItemTypeSelect) {
    els.switchItemTypeSelect.addEventListener("change", () => {
      state.switchItemType = els.switchItemTypeSelect.value;
      render();
    });
  }

  if (els.nvrItemTypeSelect) {
    els.nvrItemTypeSelect.addEventListener("change", () => {
      state.nvrItemType = els.nvrItemTypeSelect.value;
      render();
    });
  }

  const intBindings = [
    [els.camsPerGate, "camsPerGate", 0],
    [els.camsPerDock, "camsPerDock", 0],
    [els.camsPerTable, "camsPerTable", 0],
    [els.totalAreaSqft, "totalAreaSqft", 0],
    [els.palletAreaSqft, "palletAreaSqft", 0],
    [els.totalGates, "totalGates", 0],
    [els.totalDocks, "totalDocks", 0],
    [els.totalTables, "totalTables", 0],
    [els.retentionDays, "retentionDays", 1],
  ];

  intBindings.forEach(([input, key, minVal]) => {
    if (!input) return;
    input.addEventListener("input", () => {
      const parsed = parseNonNegInt(input.value, minVal);
      state[key] = Math.max(minVal, parsed);
      calcNoticeText = "";
      render();
    });
  });

  els.retentionPresetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const days = Number(btn.dataset.days);
      state.retentionDays = days;
      if (els.retentionDays) els.retentionDays.value = String(days);
      calcNoticeText = "";
      render();
    });
  });

  if (els.videoResolution) {
    els.videoResolution.addEventListener("change", () => {
      state.videoResolution = els.videoResolution.value;
      calcNoticeText = "";
      render();
    });
  }

  if (els.calculateHddBtn) {
    els.calculateHddBtn.addEventListener("click", () => {
      const check = validateStep(5);
      if (!check.ok) {
        calcNoticeText = "";
        render(check.message);
        return;
      }
      const calc = calculateSetup();
      calcNoticeText = `Calculated: ${calc.hdd.minRequiredTb.toFixed(2)} TB minimum HDD (${calc.hddUnitsNeeded} × 8TB HDD) for ${calc.totalCameras} camera(s) (${calc.hdd.codecLabel}, ${calc.hdd.fps} FPS, ${calc.hdd.bitrateKbps} kbps, 24/7, ${calc.hdd.retentionDays}d).`;
      render();
    });
  }

  if (els.roomsYesBtn) {
    els.roomsYesBtn.addEventListener("click", () => {
      state.hasRooms = true;
      render();
    });
  }

  if (els.roomsNoBtn) {
    els.roomsNoBtn.addEventListener("click", () => {
      state.hasRooms = false;
      render();
    });
  }

  if (els.openAreaYesBtn) {
    els.openAreaYesBtn.addEventListener("click", () => {
      state.includeOpenAreaCams = true;
      render();
    });
  }

  if (els.openAreaNoBtn) {
    els.openAreaNoBtn.addEventListener("click", () => {
      state.includeOpenAreaCams = false;
      render();
    });
  }

  if (els.downloadPdfBtn) {
    els.downloadPdfBtn.addEventListener("click", () => {
      downloadBomReport();
    });
  }

  if (els.printBomBtn) {
    els.printBomBtn.addEventListener("click", () => {
      triggerSinglePageA4Print();
    });
  }

  if (els.resetBtn) {
    els.resetBtn.addEventListener("click", resetCalculator);
  }
}

populateItemTypeSelectors();
bindEvents();
setStep(1);