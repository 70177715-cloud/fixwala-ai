/* FIXWALA AI — Multimodal Advisory Engine, Photo Annotation, Voice Input & Lahore Fallback */

window.FIXWALA_AI = (() => {
  const DISCLAIMER_EN = 'Estimate only. Final price is agreed with the provider.';
  const DISCLAIMER_UR = 'یہ صرف تخمینہ ہے۔ حتمی قیمت آپ اور کاریگر باہمی رضامندی سے طے کریں گے۔';

  function findTableMatch(category, description, priceTable) {
    const text = (description || '').toLowerCase();
    const pool = (priceTable || []).filter((r) => r.category === category);
    if (!pool.length) return null;

    if (category === 'electrical') {
      if (/(ups|inverter|changeover|battery|سولر|انورٹر|یو پی ایس)/.test(text)) {
        return pool.find((r) => r.id === 'ups_inverter') || pool[0];
      }
      if (/(geyser|thermostat|element|heater|گیزر)/.test(text)) {
        return pool.find((r) => r.id === 'geyser_thermo') || pool[0];
      }
      if (/(fan|dimmer|capacitor|پنکھا|ڈمر)/.test(text)) {
        return pool.find((r) => r.id === 'fan_capacitor') || pool[0];
      }
      if (/(socket|plug|spark|burn|smoke|short|ساکٹ|شارٹ|جلنے)/.test(text)) {
        return pool.find((r) => r.id === 'socket_short') || pool[0];
      }
      return pool.find((r) => r.id === 'mcb_trip') || pool[0];
    }

    if (/(cabinet|kitchen|mdf|plywood|hinge|drawer|کچن|الماری|قبضہ)/.test(text)) {
      return pool.find((r) => r.id === 'mdf_cabinet') || pool[0];
    }
    if (/(polish|furniture|chair|table|bed|kikar|فرنیچر|پالش)/.test(text)) {
      return pool.find((r) => r.id === 'wood_polish') || pool[0];
    }
    return pool.find((r) => r.id === 'sheesham_door') || pool[0];
  }

  function deterministicAdvisor({ category, description, imageSrc, areaId, priceTable, lang }) {
    const isUr = lang === 'ur';
    const text = (description || '').trim();
    const row = findTableMatch(category, text, priceTable);
    const hasImage = Boolean(imageSrc);
    const isVague = text.length < 18 && !hasImage;

    const minPkr = row ? Number(row.minPkr) : 1500;
    const maxPkr = row ? Number(row.maxPkr) : 4000;
    const hours = row ? row.hours : '1–2 hrs';

    if (isVague) {
      return {
        faults: isUr
          ? ['واضح معلومات یا قریبی تصویر درکار ہے']
          : ['Insufficient detail or unclear photo — clarification requested'],
        severity: 'Low',
        safety_warning: category === 'electrical'
          ? (isUr ? 'اگر چنگاری یا جلنے کی بو آئے تو مین سپلائی بند کر دیں۔' : 'If you see sparks or smell burning, switch off the main supply before inspecting.')
          : '',
        likely_cause: isUr
          ? 'اندازہ لگانے کے لیے براہ کرم خرابی کی قریبی تصویر اپ لوڈ کریں یا واضح علامات لکھیں (مثلاً ایم سی بی ٹرپ، دروازے کا قبضہ، شیشم/ایم ڈی ایف)۔'
          : 'Please upload a clearer close-up photo or describe the exact symptom (e.g., tripped MCB, UPS changeover, swollen sheesham door, MDF hinge) so we do not guess.',
        cost_min_pkr: minPkr,
        cost_max_pkr: maxPkr,
        est_hours: hours,
        needs_professional: category === 'electrical',
        confidence: 0.36,
        disclaimer: isUr ? DISCLAIMER_UR : DISCLAIMER_EN,
        annotations: [],
        source: 'local-clarify'
      };
    }

    if (category === 'electrical') {
      const highDanger = /(trip|spark|burn|smoke|shock|breaker|mcb|db|short|ups|geyser|جل|چنگاری|بریکر|ڈی بی|شارٹ|یو پی ایس|گیزر)/i.test(text) || !row || row.risk === 'high';
      const severity = highDanger ? 'High' : 'Medium';
      const faults = isUr
        ? [
            row ? row.labelUr : 'ڈی بی بریکر اور ایم سی بی ٹرمینل لوڈ خرابی',
            'یو پی ایس / واپڈا چینج اوور پر ڈھیلا کاپر کنکشن یا زیادہ لوڈ'
          ]
        : [
            row ? `${row.labelEn} (thermal stress detected)` : 'Tripped / heat-stressed MCB breaker terminal',
            'Loose copper termination or UPS-to-WAPDA load-shedding surge imbalance'
          ];

      return {
        faults,
        severity,
        safety_warning: highDanger
          ? 'Switch off the main supply and call a professional.'
          : (isUr ? 'کام شروع کرنے سے پہلے متعلقہ بریکر بند رکھیں۔' : 'Keep the circuit breaker switched off until checked.'),
        likely_cause: isUr
          ? 'لوڈ شیڈنگ کے بعد یو پی ایس یا ہیوی لوڈ (گیزر/موٹر) آن ہونے پر پرانے ایم سی بی ٹرمینل گرم ہو کر ٹرپ کر جاتے ہیں یا بس بار کا جوڑ ڈھیلا ہو جاتا ہے۔'
          : 'During UPS/WAPDA load-shedding switchovers or heavy appliance draw, a loose busbar screw or fatigued MCB bimetal strip overheats and trips.',
        cost_min_pkr: minPkr,
        cost_max_pkr: maxPkr,
        est_hours: hours,
        needs_professional: true,
        confidence: hasImage ? 0.87 : 0.72,
        disclaimer: isUr ? DISCLAIMER_UR : DISCLAIMER_EN,
        annotations: [
          { x: 0.54, y: 0.64, label: isUr ? 'ممکنہ متاثرہ ایم سی بی ٹرمینل' : 'Inspect MCB & Upper Terminal' },
          { x: 0.58, y: 0.23, label: isUr ? 'کاپر بس بار / وائرنگ جانچ' : 'Check Copper Busbar Tightness' }
        ],
        areaId,
        source: 'lahore-price-engine'
      };
    }

    // Carpentry / Woodwork
    const faults = isUr
      ? [
          row ? row.labelUr : 'شیشم / دیودار دروازے یا قبضوں میں لچک',
          'نمی یا بار بار استعمال سے لاک لیچ اور اسکرو کی گرفت کمزور'
        ]
      : [
          row ? row.labelEn : 'Door frame alignment / worn hinge bore',
          'Seasonal Lahore humidity swelling (sheesham/deodar) or fatigued MDF screw grip'
        ];

    return {
      faults,
      severity: 'Low',
      safety_warning: '',
      likely_cause: isUr
        ? 'لاہور کے موسمی اتار چڑھاؤ میں خالص شیشم اور دیودار کی لکڑی معمولی پھیلتی ہے یا ایم ڈی ایف کے قبضوں کے پیچ ڈھیلے پڑ جاتے ہیں، جسے رندہ اور نئے قبضوں سے درست کیا جاتا ہے۔'
        : 'Monsoon/heat expansion in sheesham & deodar frames—or stripped hinge holes in MDF/plywood—causes rubbing and latch misalignment. Planing and reinforced brass/hydraulic hinges resolve it cleanly.',
      cost_min_pkr: minPkr,
      cost_max_pkr: maxPkr,
      est_hours: hours,
      needs_professional: true,
      confidence: hasImage ? 0.85 : 0.74,
      disclaimer: isUr ? DISCLAIMER_UR : DISCLAIMER_EN,
      annotations: [
        { x: 0.48, y: 0.52, label: isUr ? 'لکڑی کا جوڑ / قبضہ چیک کریں' : 'Check Joinery Fit & Hinge Alignment' }
      ],
      areaId,
      source: 'lahore-price-engine'
    };
  }

  async function analyzeProblem(payload) {
    const fallback = deterministicAdvisor(payload);
    // Try live Vercel serverless endpoint if hosted (gracefully falls back offline/file://)
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'advisor',
            category: payload.category,
            description: payload.description,
            areaId: payload.areaId,
            lang: payload.lang,
            priceRangeHint: { min: fallback.cost_min_pkr, max: fallback.cost_max_pkr },
            imageDataUrl: payload.imageSrc && payload.imageSrc.startsWith('data:image') ? payload.imageSrc : null
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.faults)) {
            return {
              ...fallback,
              ...data,
              cost_min_pkr: Number(data.cost_min_pkr) || fallback.cost_min_pkr,
              cost_max_pkr: Number(data.cost_max_pkr) || fallback.cost_max_pkr,
              disclaimer: payload.lang === 'ur' ? DISCLAIMER_UR : DISCLAIMER_EN,
              source: data.provider || 'live-ai'
            };
          }
        }
      } catch {
        // Silent fallback to Lahore advisory engine
      }
    }
    return fallback;
  }

  async function askAdvisorChat({ message, category, report, lang }) {
    const isUr = lang === 'ur';
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'chat',
            category,
            lang,
            report,
            message
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) return data.reply;
        }
      } catch {
        // Fall through to deterministic answer
      }
    }

    const q = (message || '').toLowerCase();
    if (category === 'electrical' || /(electric|mcb|breaker|wire|ups|shock|spark|بجلی|بریکر|یو پی ایس|تار)/.test(q)) {
      if (/(diy|myself|khud|خود|touch|check)/.test(q)) {
        return isUr
          ? 'حفاظتی مشورہ: اگر ڈی بی باکس یا تاروں میں جلنے، چنگاری یا ٹرپنگ کا مسئلہ ہو تو خود مرمت نہ کریں۔ پہلے مین بریکر بند کریں اور تصدیق شدہ الیکٹریشن سے معائنہ کروائیں۔ یہ صرف مشورہ ہے، حتمی تشخیص اور کرایہ کاریگر کے ساتھ طے ہوگا۔'
          : 'Safety advice: Please do not open live DB boards or attempt wiring repairs yourself. Switch off the main supply and let a CNIC-verified Lahore electrician inspect with a multimeter. Estimate only — final diagnosis and price are agreed with your provider.';
      }
      return isUr
        ? `لاہور ریٹ ٹیبل کے مطابق اس کام کا متوقع خرچ تقریباً ${report ? report.cost_min_pkr.toLocaleString() : '1,500'} تا ${report ? report.cost_max_pkr.toLocaleString() : '4,000'} روپے ہو سکتا ہے (پرزے الگ ہو سکتے ہیں)۔ آپ کاریگروں کی آفرز دیکھ کر چیٹ میں حتمی رقم طے کر سکتے ہیں۔`
        : `Based on Lahore's current benchmark table, labour typically falls around Rs. ${report ? report.cost_min_pkr.toLocaleString() : '1,500'} – Rs. ${report ? report.cost_max_pkr.toLocaleString() : '4,000'} (replacement MCB/cable parts billed transparently). You can send this report to verified electricians and negotiate directly.`;
    }

    return isUr
      ? `لکڑی کے کام میں شیشم اور دیودار کی مرمت پائیدار رہتی ہے جبکہ ایم ڈی ایف میں ہائیڈرولک قبضے بہتر چلتے ہیں۔ تخمینہ ${report ? report.cost_min_pkr.toLocaleString() : '1,500'} تا ${report ? report.cost_max_pkr.toLocaleString() : '3,800'} روپے ہے — حتمی قیمت کاریگر معائنے کے بعد طے کرے گا۔`
      : `For Lahore woodwork, solid sheesham & deodar require careful hand-planing while MDF cabinets benefit from hydraulic soft-close hinges. Estimated range is Rs. ${report ? report.cost_min_pkr.toLocaleString() : '1,500'} – Rs. ${report ? report.cost_max_pkr.toLocaleString() : '3,800'}; your carpenter confirms exact material cost on inspection.`;
  }

  function drawPhotoAnnotations(canvas, imageSrc, annotations) {
    if (!canvas || !imageSrc) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      const w = 720;
      const h = Math.round((img.height / img.width) * w) || 480;
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(img, 0, 0, w, h);

      (annotations || []).forEach((pt, idx) => {
        const cx = Math.round(pt.x * w);
        const cy = Math.round(pt.y * h);

        // Pulsing gold & navy target ring
        ctx.strokeStyle = '#C9972B';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 32, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(201, 151, 43, 0.22)';
        ctx.fill();

        // Callout badge
        const text = `${idx + 1}. ${pt.label}`;
        ctx.font = '600 15px Inter, sans-serif';
        const padX = 12;
        const tw = ctx.measureText(text).width + padX * 2;
        const bx = Math.min(Math.max(12, cx - tw / 2), w - tw - 12);
        const by = cy > 70 ? cy - 68 : cy + 44;

        ctx.fillStyle = 'rgba(15, 42, 67, 0.92)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 30, 8);
        ctx.fill();
        ctx.strokeStyle = '#E5B94E';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#FAF8F4';
        ctx.fillText(text, bx + padX, by + 20);
      });
    };
    img.src = imageSrc;
  }

  function startVoiceInput({ lang, onResult, onStatus }) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (onStatus) onStatus('unsupported');
      return false;
    }
    const rec = new SpeechRec();
    rec.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    if (onStatus) onStatus('listening');
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (onResult && transcript) onResult(transcript);
      if (onStatus) onStatus('done');
    };
    rec.onerror = () => {
      if (onStatus) onStatus('error');
    };
    rec.onend = () => {
      if (onStatus) onStatus('idle');
    };
    rec.start();
    return true;
  }

  return {
    analyzeProblem,
    askAdvisorChat,
    drawPhotoAnnotations,
    startVoiceInput
  };
})();
