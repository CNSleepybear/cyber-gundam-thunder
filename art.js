const BattleArt = (() => {
    const sprites = new Map();
    const icons = {
        railgun: '<path d="M10 40 38 12m-20 28 24-24M8 32l8 8m14-28 8 8M8 44l8-2m20-36 6 6"/>',
        funnel: '<path d="m24 18 6 10-6 12-6-12Zm-14-8 5 8-5 8-5-8Zm28 0 5 8-5 8-5-8ZM20 8h8M8 34l8 6m24-6-8 6"/>',
        shield: '<path d="m24 6 16 7v13c0 9-16 17-16 17S8 35 8 26V13Zm0 7v23M14 17h20"/>',
        multishot: '<path d="M24 42V8m-4 7 4-7 4 7M12 38 6 14m-2 8 2-8 6 5M36 38l6-24m-6 5 6-5 2 8"/>',
        newtype: '<path d="m24 5 5 14 14 5-14 5-5 14-5-14-14-5 14-5ZM24 16v16M16 24h16"/>',
        crit: '<path d="m28 5-16 22h11l-3 16 16-22H25Z"/>',
        overclock: '<path d="M8 30a17 17 0 1 1 32 0M24 28l10-12M8 34h32M15 40h18"/><circle cx="24" cy="28" r="3"/>',
        vampire: '<path d="M24 6S10 22 10 30a14 14 0 0 0 28 0C38 22 24 6 24 6ZM18 31h12m-6-6v12"/>',
        white_devil: '<path d="m6 12 12 8 6-12 6 12 12-8-7 24H13ZM16 29h16M18 41h12"/>',
        transam: '<path d="m8 34 12-12-6-6 20-8-8 20-6-6ZM10 40l6-6m-12 0 6-6m10 16 6-6"/>'
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lightEffects = reducedMotion.matches;
    let background = null;
    let debris = null;
    let backgroundWidth = 0;
    let backgroundHeight = 0;
    let phase = 0;

    function polygon(context, points, fill, stroke = '#152633', width = 1.4) {
        context.beginPath();
        points.forEach((point, index) => {
            if (index === 0) context.moveTo(point[0], point[1]);
            else context.lineTo(point[0], point[1]);
        });
        context.closePath();
        if (/^#[0-9a-f]{6}$/i.test(fill)) {
            const coordinates = points.map(point => point[1]);
            const gradient = context.createLinearGradient(0, Math.min(...coordinates), 0, Math.max(...coordinates) + 1);
            const red = parseInt(fill.slice(1, 3), 16);
            const green = parseInt(fill.slice(3, 5), 16);
            const blue = parseInt(fill.slice(5, 7), 16);
            gradient.addColorStop(0, fill);
            gradient.addColorStop(1, `rgb(${Math.round(red * 0.77)}, ${Math.round(green * 0.81)}, ${Math.round(blue * 0.85)})`);
            context.fillStyle = gradient;
        } else context.fillStyle = fill;
        context.fill();
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = width;
            context.stroke();
        }
    }

    function line(context, points, color, width = 1) {
        context.beginPath();
        points.forEach((point, index) => {
            if (index === 0) context.moveTo(point[0], point[1]);
            else context.lineTo(point[0], point[1]);
        });
        context.strokeStyle = color;
        context.lineWidth = width;
        context.stroke();
    }

    function glow(context, x, y, radius, color) {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        context.fillStyle = gradient;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function circle(context, x, y, radius, fill, stroke) {
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = fill;
        context.fill();
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = 1.5;
            context.stroke();
        }
    }

    function mech(context, variant = 'standard') {
        const ivory = variant === 'devil' ? '#f1fcff' : '#dce4df';
        const shade = '#889da6';
        const dark = '#233b4c';
        const accent = variant === 'reborn' ? '#ff6072' : '#ec6c43';
        const emission = variant === 'devil' ? '#bdfcff' : '#7bf3e4';
        polygon(context, [[-45, -69], [-60, -119], [-36, -107], [-17, -46]], dark);
        polygon(context, [[45, -69], [60, -119], [36, -107], [17, -46]], dark);
        line(context, [[-54, -109], [-35, -57]], emission, 3);
        line(context, [[54, -109], [35, -57]], emission, 3);
        for (const side of [-1, 1]) {
            context.save();
            context.scale(side, 1);
            polygon(context, [[13, 13], [32, 17], [39, 53], [26, 65], [11, 51]], '#162a35');
            circle(context, 26, 52, 10, '#172d38', '#526a73');
            polygon(context, [[12, 27], [34, 30], [35, 54], [25, 64], [13, 51]], ivory);
            polygon(context, [[14, 65], [35, 62], [42, 109], [31, 131], [12, 117]], ivory);
            polygon(context, [[31, 71], [35, 65], [42, 109], [31, 131], [27, 119]], shade);
            polygon(context, [[14, 72], [27, 72], [30, 92], [16, 94]], '#becbc9');
            line(context, [[16, 100], [31, 101], [33, 114]], dark);
            polygon(context, [[13, 121], [32, 128], [39, 145], [10, 145], [7, 135]], accent);
            polygon(context, [[9, 138], [37, 138], [39, 145], [10, 145]], '#8a3b35');
            polygon(context, [[26, -23], [53, -32], [65, -15], [55, 5], [34, 2]], dark);
            circle(context, 51, 1, 8, '#132a35', '#6e8890');
            polygon(context, [[44, 0], [62, -1], [68, 28], [50, 34], [42, 20]], ivory);
            polygon(context, [[61, 4], [68, 28], [61, 31], [56, 6]], shade);
            circle(context, 58, 32, 7, '#192b36');
            polygon(context, [[50, 34], [67, 33], [70, 68], [61, 78], [47, 65]], ivory);
            polygon(context, [[62, 38], [67, 34], [70, 68], [61, 78], [58, 70]], shade);
            line(context, [[50, 43], [60, 43], [62, 62]], '#536a74');
            polygon(context, [[50, 70], [64, 73], [63, 85], [49, 83]], '#1b303c');
            polygon(context, [[24, -62], [57, -71], [79, -49], [70, -21], [41, -22], [25, -37]], ivory);
            polygon(context, [[57, -71], [79, -49], [70, -21], [63, -31], [67, -49]], shade);
            polygon(context, [[28, -57], [55, -64], [63, -55], [34, -47]], '#f4f5e8');
            line(context, [[35, -37], [61, -38], [64, -31]], '#657e86');
            context.fillStyle = accent;
            context.fillRect(38, -58, 14, 3);
            context.fillStyle = '#283e49';
            for (let index = 0; index < 3; index++) context.fillRect(45 + index * 5, -29, 2, 4);
            context.restore();
        }
        polygon(context, [[-23, -6], [23, -6], [28, 25], [0, 36], [-28, 25]], '#1d3241');
        for (const side of [-1, 1]) {
            context.save();
            context.scale(side, 1);
            polygon(context, [[3, 8], [26, 5], [38, 28], [29, 45], [4, 33]], ivory);
            polygon(context, [[26, 5], [38, 28], [29, 45], [23, 32]], shade);
            line(context, [[8, 23], [26, 27]], '#627b83');
            context.restore();
        }
        polygon(context, [[-14, 4], [14, 4], [12, 24], [0, 30], [-12, 24]], accent);
        polygon(context, [[-28, -59], [0, -68], [28, -59], [33, -18], [17, 3], [-17, 3], [-33, -18]], dark);
        polygon(context, [[-27, -54], [-4, -57], [-7, -29], [-32, -24]], '#33556b');
        polygon(context, [[27, -54], [4, -57], [7, -29], [32, -24]], '#294357');
        polygon(context, [[-24, -20], [24, -20], [17, 3], [-17, 3]], '#718b94');
        polygon(context, [[-9, -35], [9, -35], [13, -18], [0, -7], [-13, -18]], accent);
        for (const side of [-1, 1]) {
            context.save();
            context.scale(side, 1);
            polygon(context, [[11, -49], [24, -46], [25, -31], [12, -33]], '#e9b664');
            for (let index = 0; index < 3; index++) line(context, [[13, -44 + index * 4], [23, -42 + index * 4]], '#705536', 1.8);
            context.restore();
        }
        circle(context, 0, -23, 4, emission);
        glow(context, 0, -23, 12, '#7bf3e444');
        polygon(context, [[-10, -75], [-11, -97], [0, -108], [11, -97], [10, -75], [0, -68]], ivory);
        polygon(context, [[4, -102], [11, -97], [10, -75], [2, -72]], shade);
        polygon(context, [[-12, -88], [12, -88], [8, -82], [-8, -82]], '#162c38');
        line(context, [[-9, -85], [-2, -85]], emission, 2.5);
        line(context, [[2, -85], [9, -85]], emission, 2.5);
        polygon(context, [[-4, -81], [4, -81], [6, -75], [0, -71], [-6, -75]], '#e66848');
        polygon(context, [[-3, -98], [-28, -120], [-19, -96], [-3, -90]], '#e9b664');
        polygon(context, [[3, -98], [28, -120], [19, -96], [3, -90]], '#e9b664');
        polygon(context, [[-4, -110], [4, -110], [4, -97], [-4, -97]], accent);
        polygon(context, [[-76, 13], [-53, 17], [-43, 34], [-47, 95], [-61, 116], [-79, 86]], '#af443d');
        polygon(context, [[-76, 13], [-70, 26], [-70, 81], [-60, 103], [-61, 116], [-79, 86]], '#df6551');
        polygon(context, [[-69, 32], [-57, 34], [-54, 81], [-61, 94], [-68, 76]], '#d5dfd8');
        line(context, [[-75, 22], [-57, 25]], '#f4b08a', 2);
        polygon(context, [[-64, 49], [-59, 49], [-58, 69], [-64, 68]], '#dda95c');
        polygon(context, [[61, 48], [76, 41], [86, 52], [83, 104], [69, 108], [67, 78]], '#1b303c');
        polygon(context, [[69, 45], [75, -20], [83, -27], [89, -18], [82, 55]], '#253f4d');
        polygon(context, [[77, -19], [81, -47], [88, -46], [89, -18]], '#7d9299');
        polygon(context, [[78, -47], [80, -60], [87, -60], [88, -46]], '#1a303a');
        line(context, [[76, 2], [83, 2]], '#8bdccd', 2);
        line(context, [[72, 64], [79, 62], [78, 92]], '#59727a');
        context.font = 'bold 5px monospace';
        context.fillStyle = '#314b57';
        context.fillText('EFSF', -53, -46);
        context.fillText('01', 44, -46);
        context.fillStyle = '#ecba76';
        context.fillText('CAUTION', -71, 83);
    }

    function enemy(context, type) {
        const colors = {
            zaku: ['#81958a', '#394e47'],
            dom: ['#9a89b4', '#443853'],
            zeong: ['#83a6ae', '#354e5e'],
            sniper: ['#c5a36d', '#5f5144'],
            charger: ['#d97a66', '#753c3c'],
            carrier: ['#9da9b0', '#3c505d'],
            drone: ['#d98269', '#724042'],
            laser: ['#af84a7', '#563a57']
        };
        const [armor, shadow] = colors[type] || colors.zaku;
        if (type === 'carrier') {
            polygon(context, [[0, -105], [32, -75], [38, -12], [83, 13], [87, 70], [58, 95], [28, 83], [0, 102], [-28, 83], [-58, 95], [-87, 70], [-83, 13], [-38, -12], [-32, -75]], shadow);
            for (const side of [-1, 1]) {
                context.save();
                context.scale(side, 1);
                polygon(context, [[40, 0], [77, 23], [78, 70], [57, 81], [39, 60]], armor);
                polygon(context, [[47, 24], [70, 35], [70, 64], [47, 57]], '#182b36');
                for (let index = 0; index < 4; index++) line(context, [[50, 31 + index * 7], [65, 38 + index * 7]], '#e57a59', 3);
                polygon(context, [[13, -66], [29, -52], [33, 58], [15, 73]], armor);
                line(context, [[19, -38], [19, 40]], '#f4b982', 2);
                context.restore();
            }
            polygon(context, [[-10, -75], [10, -75], [15, 41], [0, 62], [-15, 41]], '#233a45');
            circle(context, 0, 10, 9, '#ff9862');
            return;
        }
        if (type === 'drone' || type === 'charger') {
            polygon(context, [[0, -74], [20, -20], [62, 27], [40, 45], [14, 29], [0, 67], [-14, 29], [-40, 45], [-62, 27], [-20, -20]], shadow);
            polygon(context, [[0, -59], [13, -12], [43, 29], [14, 20], [0, 47], [-14, 20], [-43, 29], [-13, -12]], armor);
            line(context, [[-30, 26], [-12, 4], [0, 12], [12, 4], [30, 26]], '#ffe0af', 2);
            circle(context, 0, -9, 5, '#ff724c');
            return;
        }
        for (const side of [-1, 1]) {
            context.save();
            context.scale(side, 1);
            polygon(context, [[17, -36], [52, -55], [67, -28], [57, -6], [26, -10]], armor);
            polygon(context, [[52, -55], [67, -28], [57, -6], [49, -20]], shadow);
            polygon(context, [[37, -5], [56, -8], [63, 38], [43, 44], [31, 16]], shadow);
            polygon(context, [[40, 3], [51, 2], [53, 29], [42, 30]], armor);
            polygon(context, [[8, 32], [28, 29], [37, 68], [33, 88], [10, 86]], shadow);
            polygon(context, [[11, 40], [25, 38], [29, 67], [14, 72]], armor);
            line(context, [[16, 52], [24, 52]], '#d0d3bd', 2);
            if (type === 'zeong' || type === 'dom') {
                polygon(context, [[18, 9], [44, 29], [39, 53], [6, 48]], armor);
            }
            context.restore();
        }
        polygon(context, [[-25, -46], [25, -46], [32, 16], [17, 37], [-17, 37], [-32, 16]], shadow);
        polygon(context, [[-21, -35], [21, -35], [24, -2], [-24, -2]], armor);
        line(context, [[-19, -21], [19, -21]], '#253a3e', 4);
        polygon(context, [[-12, -52], [-15, -70], [0, -83], [15, -70], [12, -52]], armor);
        polygon(context, [[-14, -68], [14, -68], [12, -57], [-12, -57]], '#172b33');
        line(context, [[-8, -62], [8, -62]], '#ff987a', 2);
        circle(context, 0, -62, 3, '#ffe4bf');
        polygon(context, [[-8, 3], [8, 3], [10, 18], [-10, 18]], '#cc745d');
        polygon(context, [[35, -19], [47, -19], [50, 71], [38, 71]], '#24353f');
        if (type === 'sniper') {
            polygon(context, [[39, -24], [39, -108], [45, -120], [51, -108], [49, -24]], '#b5c0ba');
            line(context, [[44, -95], [44, -40]], '#edb978', 2);
        }
        if (type === 'laser') circle(context, 0, -17, 12, '#f5a9a4', '#61434f');
        if (type === 'zaku') {
            polygon(context, [[-48, -50], [-58, -74], [-37, -54]], '#adb3a0');
            polygon(context, [[-65, -34], [-84, -43], [-67, -22]], '#adb3a0');
        }
    }

    function sprite(type, variant = 'standard') {
        const key = `${type}:${variant}`;
        if (sprites.has(key)) return sprites.get(key);
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 320;
        const context = canvas.getContext('2d');
        context.translate(128, 153);
        if (type === 'player') mech(context, variant);
        else {
            context.scale(1, -1);
            enemy(context, type);
        }
        sprites.set(key, canvas);
        return canvas;
    }

    function createBackground(width, height) {
        backgroundWidth = width;
        backgroundHeight = height;
        background = document.createElement('canvas');
        background.width = width;
        background.height = height;
        const context = background.getContext('2d');
        const sky = context.createLinearGradient(0, 0, width, height);
        sky.addColorStop(0, '#0a1820');
        sky.addColorStop(0.55, '#0b1c27');
        sky.addColorStop(1, '#030a12');
        context.fillStyle = sky;
        context.fillRect(0, 0, width, height);
        glow(context, width * 0.67, height * 0.38, width * 0.55, '#30536745');
        const radius = Math.max(width * 0.38, height * 0.48);
        context.save();
        context.beginPath();
        context.arc(width * 0.79, height * 0.23, radius, 0, Math.PI * 2);
        context.clip();
        const planet = context.createLinearGradient(width * 0.5, 0, width, height * 0.6);
        planet.addColorStop(0, '#355b65');
        planet.addColorStop(0.4, '#1e3c50');
        planet.addColorStop(0.85, '#0b1b2a');
        planet.addColorStop(1, '#060d16');
        context.fillStyle = planet;
        context.fillRect(0, 0, width, height);
        context.save();
        context.translate(width * 0.8, height * 0.18);
        context.rotate(-0.38);
        context.scale(radius / 340, radius / 340);
        polygon(context, [[-230, -155], [-173, -195], [-107, -177], [-62, -123], [-90, -81], [-66, -46], [-88, 8], [-133, -7], [-144, 46], [-174, 22], [-184, -30], [-225, -61], [-209, -114]], '#507b7428', null);
        polygon(context, [[15, -245], [80, -220], [96, -161], [165, -145], [180, -95], [130, -63], [154, -22], [100, 9], [70, 92], [31, 139], [3, 105], [17, 54], [-15, 16], [-1, -46], [-35, -88], [5, -156]], '#587c6b20', null);
        polygon(context, [[-130, 70], [-80, 51], [-43, 87], [-60, 145], [-95, 209], [-133, 161], [-142, 112]], '#4e706a28', null);
        for (let index = 0; index < 13; index++) {
            context.beginPath();
            context.moveTo(-300, -235 + index * 41);
            context.bezierCurveTo(-140, -285 + index * 43, 120, -130 + index * 27, 340, -189 + index * 42);
            context.strokeStyle = index % 3 === 0 ? '#cbdacf0b' : '#d1dfdf06';
            context.lineWidth = 8 + index % 4 * 6;
            context.stroke();
        }
        context.restore();
        for (let index = 0; index < 38; index++) {
            const position = index * 31.7;
            context.save();
            context.translate(width * 0.5, position - 200);
            context.rotate(-0.38);
            context.fillStyle = index % 3 === 0 ? '#8cb5b50c' : '#b1c4be06';
            context.fillRect(-width, 0, width * 3, 8 + index % 5 * 10);
            context.restore();
        }
        context.restore();
        context.beginPath();
        context.arc(width * 0.79, height * 0.23, radius, Math.PI * 0.42, Math.PI * 1.7);
        context.strokeStyle = '#92d8d133';
        context.lineWidth = 3;
        context.stroke();
        context.save();
        context.translate(width * 0.72, height * 0.22);
        context.rotate(-0.45);
        context.scale(1, 0.35);
        for (let index = 0; index < 3; index++) {
            context.beginPath();
            context.arc(0, 0, radius * 1.15 + index * 9, 0, Math.PI * 2);
            context.strokeStyle = index === 0 ? '#b5c7be24' : '#b5c7be0a';
            context.lineWidth = index === 0 ? 10 : 1;
            context.stroke();
        }
        context.restore();
        const vignette = context.createRadialGradient(width * 0.6, height * 0.4, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.8);
        vignette.addColorStop(0, 'transparent');
        vignette.addColorStop(1, '#02070dd9');
        context.fillStyle = vignette;
        context.fillRect(0, 0, width, height);
        debris = document.createElement('canvas');
        debris.width = width;
        debris.height = height + 440;
        const structure = debris.getContext('2d');
        for (const side of [-1, 1]) {
            structure.save();
            structure.translate(side < 0 ? -80 : width + 80, 0);
            structure.scale(side < 0 ? 1 : -1, 1);
            for (let index = 0; index < Math.ceil((height + 440) / 260); index++) {
                const offset = index * 260;
                polygon(structure, [[0, offset], [160, offset + 36], [185, offset + 140], [115, offset + 199], [0, offset + 221]], '#0c1b2499', '#45606a26');
                polygon(structure, [[70, offset + 30], [148, offset + 48], [163, offset + 125], [111, offset + 150], [58, offset + 108]], '#1d303947', '#59717926');
                line(structure, [[85, offset + 40], [128, offset + 54], [140, offset + 100]], '#99b7b82a');
                polygon(structure, [[50, offset + 25], [72, offset + 31], [66, offset + 95], [45, offset + 88]], '#30454e28', '#97b3b01c');
                for (let panel = 0; panel < 5; panel++) {
                    line(structure, [[85, offset + 67 + panel * 8], [141, offset + 81 + panel * 8]], '#718e8c22', 2);
                }
                circle(structure, 102, offset + 113, 12, '#101e2866', '#73898c2a');
                circle(structure, 102, offset + 113, 6, '#34465155');
                line(structure, [[35, offset + 152], [70, offset + 167], [70, offset + 197]], '#627b7e24', 3);
                line(structure, [[38, offset + 144], [79, offset + 162], [79, offset + 193]], '#627b7e16');
                structure.fillStyle = '#c1815740';
                for (let light = 0; light < 3; light++) structure.fillRect(122 - light * 10, offset + 170 + light * 3, 5, 3);
            }
            structure.restore();
        }
        for (let index = 0; index < 1800; index++) {
            const positionX = (Math.sin(index * 127.1) * 43758.5453 % 1 + 1) % 1 * width;
            const positionY = (Math.sin(index * 311.7) * 27412.3284 % 1 + 1) % 1 * height;
            context.fillStyle = index % 2 === 0 ? '#bad5ca05' : '#020a0f0b';
            context.fillRect(positionX, positionY, 1, 1);
        }
    }

    function drawBackground(context, width, height, stars, playing, timestamp) {
        if (!background || width !== backgroundWidth || height !== backgroundHeight) createBackground(width, height);
        context.drawImage(background, 0, 0);
        if (playing && !lightEffects) phase += 0.35;
        const offset = phase % 260;
        context.drawImage(debris, 0, offset - 260);
        stars.forEach((star, index) => {
            context.globalAlpha = 0.2 + (star.brightness || 0.3) * 0.5;
            context.fillStyle = index % 5 === 0 ? '#bddbd4' : '#8cabbc';
            context.fillRect(star.x, star.y, Math.min(star.size, 1.7), Math.min(star.size, 1.7));
            if (playing && index % 9 === 0 && !lightEffects) {
                context.globalAlpha = 0.08;
                context.fillRect(star.x, star.y - 14, 0.7, 14);
            }
        });
        context.globalAlpha = 1;
        if (!lightEffects) glow(context, width * 0.97, height * 0.06, width * 0.23, '#e5a56c12');
        if (playing) {
            context.strokeStyle = '#89b7b30b';
            context.lineWidth = 1;
            const spacing = 120;
            const drift = timestamp * 0.007 % spacing;
            for (let position = drift; position < height; position += spacing) {
                line(context, [[width * 0.2, position], [width * 0.8, position]], '#89b7b308');
            }
        }
    }

    function drawHero(context, width, height, timestamp) {
        const compact = width < 760;
        const centerX = compact ? width * 0.73 : width * 0.735;
        const centerY = compact ? height * 0.47 : height * 0.49;
        const scale = Math.min(compact ? width / 390 : width / 650, height / 460, 2.8);
        context.save();
        context.translate(centerX, centerY);
        context.strokeStyle = '#a6c9c71a';
        context.lineWidth = 1;
        const radius = scale * 125;
        for (const size of [radius, radius + 18, radius + 70]) {
            context.beginPath();
            context.arc(0, 0, size, 0, Math.PI * 2);
            context.stroke();
        }
        context.save();
        context.rotate(-0.35);
        context.setLineDash([3, 12]);
        context.beginPath();
        context.arc(0, 0, radius + 36, 0, Math.PI * 2);
        context.strokeStyle = '#c3dbd530';
        context.stroke();
        context.restore();
        line(context, [[-radius - 90, 0], [radius + 90, 0]], '#a6c9c715');
        line(context, [[0, -radius - 90], [0, radius + 90]], '#a6c9c715');
        glow(context, 0, 20, scale * 140, '#8accbb12');
        context.translate(0, lightEffects ? 0 : Math.sin(timestamp * 0.0008) * 5);
        context.rotate(-0.12);
        context.scale(scale, scale);
        mech(context);
        glow(context, -39, 88, 40, '#5bdfdf0c');
        glow(context, 38, 88, 40, '#5bdfdf0c');
        context.restore();
    }

    function drawPlayer(context, player, timestamp) {
        const variant = player.isWhiteDevil ? 'devil' : player.secondLifeUsed ? 'reborn' : 'standard';
        const image = sprite('player', variant);
        const size = 0.29;
        context.save();
        for (const ghost of player.afterImages) {
            context.globalAlpha = ghost.life / 30 * 0.25;
            context.drawImage(image, ghost.x - 128 * size, ghost.y - 153 * size, 256 * size, 320 * size);
        }
        context.globalAlpha = player.invulnerable > 0 ? 0.45 + Math.sin(timestamp * 0.025) * 0.3 : 1;
        context.translate(player.x, player.y);
        const dashActive = player.invulnerable > 0 && player.dashCooldown > 100;
        const plume = dashActive ? 58 : 22 + Math.sin(timestamp * 0.03) * 6;
        for (const side of [-1, 1]) {
            const position = side * 8;
            if (!lightEffects) glow(context, position, 39, plume, '#56d9e429');
            polygon(context, [[position - 3, 32], [position + 3, 32], [position + 2, 43], [position, 32 + plume], [position - 2, 43]], '#82edecc0', null);
            polygon(context, [[position - 1.3, 32], [position + 1.3, 32], [position, 46]], '#eefff7', null);
        }
        if (player.newtypeActive || dashActive) {
            circle(context, 0, 0, 42, '#63e3e90a', '#83eee96b');
        }
        context.drawImage(image, -128 * size, -153 * size, 256 * size, 320 * size);
        circle(context, 0, 0, 2.3, '#d4fff1', '#318d87');
        if (player.fireTimer < 2 && !lightEffects) {
            glow(context, 0, -19, 17, '#a7fced40');
            line(context, [[-6, -19], [6, -19]], '#ecfff1', 1);
        }
        if (player.hasFunnels) {
            player.dragoons.forEach(drone => {
                if (drone.x === undefined) return;
                context.save();
                context.translate(drone.x - player.x, drone.y - player.y);
                context.rotate(timestamp * 0.002);
                polygon(context, [[0, -9], [5, 0], [0, 9], [-5, 0]], '#dcd5b5', '#223c43');
                line(context, [[0, -4], [0, 4]], '#83eee9', 2);
                context.restore();
            });
        }
        context.restore();
    }

    function drawEnemy(context, unit, timestamp, player) {
        const size = unit.size * (unit.type === 'carrier' ? 2.25 : unit.type === 'drone' ? 2.2 : 2.65);
        const image = sprite(unit.type);
        context.save();
        context.translate(unit.x, unit.y);
        const thrust = unit.charging ? 28 : 12 + Math.sin(timestamp * 0.02 + unit.x) * 3;
        polygon(context, [[-5, -size * 0.32], [5, -size * 0.32], [0, -size * 0.32 - thrust]], '#ef9b6a90', null);
        if (unit.lastHit && timestamp - unit.lastHit < 85) context.filter = 'brightness(1.8)';
        context.drawImage(image, -size * 0.5, -size * 0.62, size, size * 1.25);
        context.restore();
        if (unit.aiming && player) {
            context.save();
            context.setLineDash([3, 7]);
            line(context, [[unit.x, unit.y], [player.x, player.y]], '#ff9b7977');
            context.restore();
        }
        if (unit.firingLaser) {
            context.save();
            context.shadowBlur = lightEffects ? 0 : 15;
            context.shadowColor = '#ff735f';
            const end = [unit.x + Math.cos(unit.angle) * 600, unit.y + Math.sin(unit.angle) * 600];
            line(context, [[unit.x, unit.y], end], '#ff735fbb', 8);
            line(context, [[unit.x, unit.y], end], '#ffe9cb', 2);
            context.restore();
        }
        if (unit.hp < unit.maxHp) {
            const width = Math.max(26, unit.size);
            context.fillStyle = '#03101cbb';
            context.fillRect(unit.x - width / 2, unit.y - size * 0.6 - 8, width, 3);
            context.fillStyle = '#ec9975';
            context.fillRect(unit.x - width / 2, unit.y - size * 0.6 - 8, width * Math.max(0, unit.hp / unit.maxHp), 2);
        }
    }

    function drawBullet(context, bullet) {
        context.save();
        const color = bullet.isPlayer ? (bullet.color === '#FFD700' ? '#8ef2e6' : bullet.color) : '#ff8e70';
        if (bullet.trail.length > 1) {
            const start = bullet.trail[0];
            context.globalAlpha = 0.2;
            line(context, [[start.x, start.y], [bullet.x, bullet.y]], color, bullet.isPlayer ? 3 : 2);
            context.globalAlpha = 1;
        }
        context.translate(bullet.x, bullet.y);
        context.rotate(Math.atan2(bullet.vy, bullet.vx) + Math.PI / 2);
        context.shadowColor = color;
        context.shadowBlur = lightEffects ? 0 : 9;
        if (bullet.isPlayer) {
            const width = Math.max(2.4, bullet.size * 0.5);
            polygon(context, [[0, -10], [width / 2, -5], [width / 2, 7], [0, 11], [-width / 2, 7], [-width / 2, -5]], color, null);
            context.fillStyle = '#edfff8';
            context.fillRect(-0.7, -7, 1.4, 12);
        } else {
            circle(context, 0, 0, bullet.size * 0.72, '#ff946f', '#ffc9a3');
            circle(context, 0, 0, bullet.size * 0.3, '#fff2da');
        }
        context.restore();
    }

    function drawParticle(context, particle) {
        context.save();
        context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        if (!lightEffects && particle.size < 4) {
            line(context, [[particle.x - particle.vx * 2, particle.y - particle.vy * 2], [particle.x, particle.y]], particle.color, Math.max(0.8, particle.size * 0.4));
        } else {
            context.translate(particle.x, particle.y);
            context.rotate(particle.life * 0.16);
            context.fillStyle = particle.color;
            context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.6);
        }
        context.restore();
    }

    function drawShockwave(context, wave) {
        context.save();
        const alpha = wave.life / wave.maxLife;
        context.globalAlpha = alpha * 0.7;
        if (alpha > 0.8) {
            glow(context, wave.x, wave.y, Math.max(wave.radius * 2, 20), '#ffce8c70');
            circle(context, wave.x, wave.y, wave.radius * 0.5, '#fff2d5');
        }
        circle(context, wave.x, wave.y, wave.radius, 'transparent', wave.color);
        context.globalAlpha = alpha * 0.12;
        circle(context, wave.x, wave.y, wave.radius * 0.9, '#ffc184');
        context.restore();
    }

    function icon(id) {
        const aliases = { magnetic_rail: 'railgun', fin_funnel: 'funnel', phase_shift: 'shield', barrage: 'multishot', zero_system: 'crit', overdrive: 'overclock', trans_am: 'transam' };
        return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter">${icons[aliases[id] || id] || icons.newtype}</svg>`;
    }

    function setLightEffects(value) {
        lightEffects = value;
        document.body.classList.toggle('light-effects', value);
    }

    return { drawBackground, drawHero, drawPlayer, drawEnemy, drawBullet, drawParticle, drawShockwave, icon, setLightEffects, get lightEffects() { return lightEffects; } };
})();
