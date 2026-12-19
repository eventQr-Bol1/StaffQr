import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ScanLine, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { validateAndCheckIn } from '../utils/qrCheckin';

export default function QrScannerPanel({ eventId }) {
  const scannerRef = useRef(null);
  const lockRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [result, setResult] = useState(null);

  const processCode = async (rawValue) => {
    if (!rawValue || lockRef.current) return;
    lockRef.current = true;
    try {
      const outcome = await validateAndCheckIn(rawValue, eventId);
      setResult(outcome);
    } finally {
      setTimeout(() => {
        lockRef.current = false;
      }, 1500);
    }
  };

  useEffect(() => {
    const regionId = 'staff-qr-reader';
    const html5Qr = new Html5Qrcode(regionId);
    scannerRef.current = html5Qr;

    html5Qr
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => processCode(decodedText),
        () => {}
      )
      .then(() => setScanning(true))
      .catch(() => setScanning(false));

    return () => {
      html5Qr
        .stop()
        .catch(() => {})
        .finally(() => html5Qr.clear().catch(() => {}));
    };
  }, [eventId]);

  const handleManual = async (e) => {
    e.preventDefault();
    await processCode(manualCode);
    setManualCode('');
  };

  return (
    <div className="rounded-2xl bg-[#0e1226] border border-white/10 p-4 space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-semibold text-[#c7d2fe]">
          <ScanLine className="w-4 h-4" /> Escanear QR de invitado
        </span>
        <span className="text-xs text-[#9aa3c7]">
          {scanning ? 'Cámara activa' : 'Modo manual / permiso pendiente'}
        </span>
      </div>

      <div id="staff-qr-reader" className="w-full overflow-hidden rounded-xl bg-black min-h-[240px]" />

      <form onSubmit={handleManual} className="flex gap-2">
        <input
          type="text"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          placeholder="Pegar o escribir ID / QR del invitado"
          className="flex-1 rounded-xl bg-[#070815] border border-white/15 px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-xl bg-[#5a4df5] px-4 py-2 text-sm font-semibold">
          Validar
        </button>
      </form>

      {result && (
        <div
          className={`rounded-xl border p-3 text-sm flex items-start gap-2.5 ${
            result.status === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
              : result.status === 'duplicate'
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
              : 'bg-red-500/15 border-red-500/40 text-red-200'
          }`}
        >
          {result.status === 'ok' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : result.status === 'duplicate' ? (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold">{result.message}</p>
            {result.guest && <p className="text-xs opacity-90">{result.guest.name}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
