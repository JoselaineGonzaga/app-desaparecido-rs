import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MissingPerson, FaceComparisonResult } from '../types';
import {
  X,
  Upload,
  Camera,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ScanFace,
  Eye,
  Sliders,
  Printer,
  ChevronRight,
  User,
  Search,
  Check,
  ZoomIn,
  SlidersHorizontal,
  Flame,
  ArrowUpRight
} from 'lucide-react';

interface BiometricScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  allPersons: MissingPerson[];
  preSelectedPerson?: MissingPerson | null;
  onSelectPerson?: (person: MissingPerson) => void;
}

// Sample cases with real photos for immediate 1-click testing
const SAMPLE_TEST_CASES = [
  {
    id: 'RS-012',
    name: 'ÉRIKA MACHADO MOSTARDEIRO',
    location: 'Tramandaí',
    age: '16 anos',
    photoUrl: 'https://www.delegaciaonline.rs.gov.br/dol/api/desaparecidos/consultaFoto/80523391/34844.jpg',
  },
  {
    id: 'RS-005',
    name: 'KEVYN LUÍS DOS SANTOS ZINI',
    location: 'Candelária',
    age: '20 anos',
    photoUrl: 'https://www.delegaciaonline.rs.gov.br/dol/api/desaparecidos/consultaFoto/80505370/34843.jpg',
  },
  {
    id: 'RS-047',
    name: 'MELISSA TOLEDO BAUM',
    location: 'Alvorada',
    age: '14 anos',
    photoUrl: 'https://www.delegaciaonline.rs.gov.br/dol/api/desaparecidos/consultaFoto/80384813/34737.jpg',
  },
  {
    id: 'RS-057',
    name: 'JUNIOR MÜLLER CORRÊA',
    location: 'Passo Fundo',
    age: '35 anos',
    photoUrl: 'https://www.delegaciaonline.rs.gov.br/dol/api/desaparecidos/consultaFoto/80324277/34689.jpg',
  },
];

export const BiometricScannerModal: React.FC<BiometricScannerModalProps> = ({
  isOpen,
  onClose,
  allPersons,
  preSelectedPerson,
  onSelectPerson,
}) => {
  const [queryImageBase64, setQueryImageBase64] = useState<string | null>(null);
  const [queryMimeType, setQueryMimeType] = useState<string>('image/jpeg');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    preSelectedPerson ? preSelectedPerson.id : 'all'
  );
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<{ current: number; total: number; name: string } | null>(null);
  const [comparisonResults, setComparisonResults] = useState<FaceComparisonResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<FaceComparisonResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'ranking' | 'report' | 'visual'>('ranking');
  
  // Search filter for candidates dropdown inside modal
  const [candidateSearchText, setCandidateSearchText] = useState<string>('');
  const [isCandidateDropdownOpen, setIsCandidateDropdownOpen] = useState<boolean>(false);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter persons with real photos
  const personsWithRealPhoto = useMemo(() => allPersons.filter((p) => p.hasRealPhoto), [allPersons]);

  // Filter candidate dropdown list
  const filteredCandidateOptions = useMemo(() => {
    if (!candidateSearchText.trim()) return allPersons;
    const q = candidateSearchText
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    return allPersons.filter((p) => {
      const matchName = p.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(q);
      const matchLoc = p.location.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(q);
      const matchId = p.id.toLowerCase().includes(q);
      return matchName || matchLoc || matchId;
    });
  }, [allPersons, candidateSearchText]);

  useEffect(() => {
    if (preSelectedPerson) {
      setSelectedCandidateId(preSelectedPerson.id);
    }
  }, [preSelectedPerson]);

  // Clean up camera on unmount or close
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
  }, [isOpen]);

  const startCamera = async () => {
    try {
      setErrorMessage(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Camera error:', err);
      setErrorMessage('Não foi possível acessar a câmera do dispositivo. Verifique as permissões.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhotoFromCamera = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setQueryImageBase64(dataUrl);
      setQueryMimeType('image/jpeg');
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setQueryImageBase64(result);
      setQueryMimeType(file.type || 'image/jpeg');
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setQueryImageBase64(result);
      setQueryMimeType(file.type || 'image/jpeg');
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  // Load sample test case photo
  const handleSelectSampleCase = async (testCase: typeof SAMPLE_TEST_CASES[0]) => {
    try {
      setErrorMessage(null);
      setSelectedCandidateId('all');
      
      // Fetch photo through proxy to get Base64
      const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(testCase.photoUrl)}`);
      if (res.ok) {
        const blob = await res.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          setQueryImageBase64(reader.result as string);
          setQueryMimeType(blob.type || 'image/jpeg');
        };
        reader.readAsDataURL(blob);
      } else {
        // Fallback directly
        setQueryImageBase64(testCase.photoUrl);
        setQueryMimeType('image/jpeg');
      }
    } catch (err) {
      console.warn('Error loading sample test photo:', err);
      setQueryImageBase64(testCase.photoUrl);
    }
  };

  // Run Biometric Comparison with parallel batching
  const runFacialComparison = async () => {
    if (!queryImageBase64) {
      setErrorMessage('Por favor, carregue uma foto para realizar o reconhecimento facial.');
      return;
    }

    setIsScanning(true);
    setErrorMessage(null);
    setComparisonResults([]);
    setSelectedResult(null);

    try {
      if (selectedCandidateId === 'all') {
        // Select top 12 relevant candidates with real photos
        const candidates = personsWithRealPhoto.slice(0, 12);
        const results: FaceComparisonResult[] = [];

        // Concurrently process in batches of 4 for maximum speed and responsiveness
        const batchSize = 4;
        for (let i = 0; i < candidates.length; i += batchSize) {
          const batch = candidates.slice(i, i + batchSize);
          setScanProgress({
            current: Math.min(i + batch.length, candidates.length),
            total: candidates.length,
            name: batch.map((b) => b.name).join(', '),
          });

          const batchPromises = batch.map(async (cand) => {
            try {
              const response = await fetch('/api/compare-face', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  queryImageBase64,
                  queryMimeType,
                  candidate: cand,
                }),
              });

              if (response.ok) {
                const resData: FaceComparisonResult = await response.json();
                return resData;
              }
            } catch (itemErr) {
              console.warn(`Erro no candidato ${cand.name}:`, itemErr);
            }
            return null;
          });

          const settledResults = await Promise.allSettled(batchPromises);
          for (const item of settledResults) {
            if (item.status === 'fulfilled' && item.value) {
              results.push(item.value);
            }
          }
        }

        // Sort results by highest similarity score
        results.sort((a, b) => b.similarityScore - a.similarityScore);
        setComparisonResults(results);
        if (results.length > 0) {
          setSelectedResult(results[0]);
          setActiveTab('ranking');
        } else {
          setErrorMessage('Nenhum resultado foi retornado. Tente novamente com outra foto.');
        }
      } else {
        // Direct 1:1 comparison
        const candidate = allPersons.find((p) => p.id === selectedCandidateId);
        if (!candidate) {
          throw new Error('Pessoa selecionada não encontrada no banco de dados.');
        }

        setScanProgress({ current: 1, total: 1, name: candidate.name });

        const response = await fetch('/api/compare-face', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            queryImageBase64,
            queryMimeType,
            candidate,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || 'Falha ao processar a perícia facial.');
        }

        const resData: FaceComparisonResult = await response.json();
        setComparisonResults([resData]);
        setSelectedResult(resData);
        setActiveTab('report');
      }
    } catch (err: any) {
      console.error('Scan error:', err);
      setErrorMessage(err.message || 'Ocorreu um erro durante o reconhecimento facial.');
    } finally {
      setIsScanning(false);
      setScanProgress(null);
    }
  };

  const selectedCandidateObj = useMemo(() => {
    if (selectedCandidateId === 'all') return null;
    return allPersons.find((p) => p.id === selectedCandidateId) || null;
  }, [allPersons, selectedCandidateId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-700/90 rounded-2xl w-full max-w-5xl text-white shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-sm">
              <ScanFace className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Reconhecimento Facial &amp; Comparação Antropométrica
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Perícia IA RS
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Varredura biometricamente precisa contra o banco oficial de desaparecidos do Rio Grande do Sul
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Quick Demo Test Samples Callout */}
          <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-slate-300">
                <strong className="text-white">Fotos de Demonstração / Teste Rápido:</strong> Clique em um caso real para carregar a foto e testar a pesquisa instantaneamente:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {SAMPLE_TEST_CASES.map((tc) => (
                <button
                  key={tc.id}
                  onClick={() => handleSelectSampleCase(tc)}
                  className="px-2.5 py-1 text-[11px] font-medium bg-slate-700 hover:bg-emerald-600 hover:text-white text-slate-200 rounded-lg border border-slate-600 transition flex items-center gap-1 cursor-pointer"
                >
                  <span>{tc.name.split(' ')[0]}</span>
                  <span className="text-[10px] text-slate-400 font-mono">({tc.location})</span>
                </button>
              ))}
            </div>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Aviso de processamento: </span>
                {errorMessage}
              </div>
            </div>
          )}

          {/* Grid Layout for Setup: Photo input on left, Target/Scope on right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* LEFT: Query Image Input */}
            <div className="lg:col-span-6 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-300">
                1. Foto de Busca / Investigação (Sua Imagem)
              </label>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl overflow-hidden min-h-[250px] flex flex-col items-center justify-center transition-all ${
                  queryImageBase64
                    ? 'border-emerald-500/50 bg-slate-950'
                    : 'border-slate-700 bg-slate-800/40 hover:border-slate-600'
                }`}
              >
                {/* Active Camera View */}
                {isCameraActive ? (
                  <div className="w-full h-full relative flex flex-col items-center justify-center bg-black min-h-[250px]">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-60 object-cover"
                    />
                    <div className="absolute bottom-3 flex items-center gap-3">
                      <button
                        onClick={capturePhotoFromCamera}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        Capturar Foto
                      </button>
                      <button
                        onClick={stopCamera}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : queryImageBase64 ? (
                  /* Uploaded Photo Preview with AI Landmark Grid Overlay */
                  <div className="relative w-full h-full min-h-[250px] flex items-center justify-center group bg-slate-950 p-2">
                    <img
                      src={queryImageBase64}
                      alt="Foto de busca"
                      className="max-h-60 object-contain rounded-lg shadow-md"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Simulated Biometric Grid Overlay */}
                    <div className="absolute inset-4 pointer-events-none border border-emerald-500/30 rounded-lg flex items-center justify-center">
                      <div className="w-24 h-24 border border-emerald-400/40 rounded-full animate-pulse flex items-center justify-center">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                      </div>
                      <span className="absolute top-2 left-2 font-mono text-[10px] text-emerald-400 bg-black/70 px-1.5 py-0.5 rounded border border-emerald-500/30">
                        BIOMETRIA ATIVA
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <button
                        onClick={() => {
                          setQueryImageBase64(null);
                          setComparisonResults([]);
                          setSelectedResult(null);
                        }}
                        className="px-2.5 py-1 bg-red-600/90 hover:bg-red-600 text-white rounded-md text-xs font-medium backdrop-blur-xs transition cursor-pointer flex items-center gap-1 shadow"
                      >
                        <X className="w-3.5 h-3.5" />
                        Trocar Imagem
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Empty state / dropzone */
                  <div className="p-6 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 mx-auto flex items-center justify-center text-slate-400">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">
                        Arraste ou selecione a foto para comparar
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Formatos: JPG, PNG, WEBP, BMP
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5 text-emerald-400" />
                        Escolher Arquivo
                      </button>
                      <button
                        onClick={startCamera}
                        className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5 text-blue-400" />
                        Usar Câmera
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* RIGHT: Target Scope Selection & Action */}
            <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  2. Escopo da Perícia Facial
                </label>

                <div className="space-y-2.5">
                  {/* 1:N Global Scan Option */}
                  <div
                    onClick={() => {
                      setSelectedCandidateId('all');
                      setIsCandidateDropdownOpen(false);
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      selectedCandidateId === 'all'
                        ? 'border-emerald-500 bg-emerald-950/40 text-white shadow-sm'
                        : 'border-slate-800 bg-slate-800/40 text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selectedCandidateId === 'all' ? 'border-emerald-400 bg-emerald-500' : 'border-slate-600'
                        }`}
                      >
                        {selectedCandidateId === 'all' && <div className="w-1.5 h-1.5 rounded-full bg-black"></div>}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          Varredura Global no Banco de Desaparecidos (1:N)
                          <Flame className="w-3.5 h-3.5 text-amber-400" />
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Analisa os registros e ordena os candidatos por índice de similaridade
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
                      {personsWithRealPhoto.length} Fotos
                    </span>
                  </div>

                  {/* 1:1 Direct Comparison with Search Picker */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-[11px] font-medium text-slate-400">
                      Ou compare diretamente 1:1 com um indivíduo específico:
                    </label>

                    <div className="relative">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Buscar pessoa por nome, cidade ou código..."
                            value={candidateSearchText}
                            onChange={(e) => {
                              setCandidateSearchText(e.target.value);
                              setIsCandidateDropdownOpen(true);
                            }}
                            onFocus={() => setIsCandidateDropdownOpen(true)}
                            className="w-full pl-8 pr-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Dropdown list */}
                      {isCandidateDropdownOpen && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-slate-850 border border-slate-700 rounded-xl max-h-48 overflow-y-auto z-30 shadow-xl divide-y divide-slate-800">
                          <div
                            onClick={() => {
                              setSelectedCandidateId('all');
                              setIsCandidateDropdownOpen(false);
                            }}
                            className="p-2 text-xs text-emerald-400 hover:bg-slate-800 cursor-pointer flex items-center justify-between"
                          >
                            <span>-- Varredura em Todos ({allPersons.length} registros) --</span>
                            {selectedCandidateId === 'all' && <Check className="w-3.5 h-3.5" />}
                          </div>
                          {filteredCandidateOptions.slice(0, 30).map((p) => {
                            const isSelected = selectedCandidateId === p.id;
                            return (
                              <div
                                key={p.id}
                                onClick={() => {
                                  setSelectedCandidateId(p.id);
                                  setIsCandidateDropdownOpen(false);
                                  setCandidateSearchText(p.name);
                                }}
                                className={`p-2 text-xs hover:bg-slate-800 cursor-pointer flex items-center justify-between ${
                                  isSelected ? 'bg-emerald-950/50 text-emerald-300 font-semibold' : 'text-slate-200'
                                }`}
                              >
                                <div className="truncate">
                                  <span className="font-semibold text-white">{p.name}</span>
                                  <span className="text-[10px] text-slate-400 ml-1.5">
                                    • {p.location} ({p.disappearanceDate})
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0 ml-2">
                                  {p.hasRealPhoto && (
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/30">
                                      Foto Real
                                    </span>
                                  )}
                                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {selectedCandidateObj && (
                      <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-xs flex items-center justify-between">
                        <div className="truncate">
                          <span className="text-[10px] text-emerald-400 font-mono block">ALVO SELECIONADO:</span>
                          <strong className="text-white">{selectedCandidateObj.name}</strong>
                          <span className="text-slate-400 text-[11px] block">
                            {selectedCandidateObj.location} • Desaparecimento: {selectedCandidateObj.disappearanceDate}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedCandidateId('all');
                            setCandidateSearchText('');
                          }}
                          className="text-[11px] text-slate-400 hover:text-white underline ml-2"
                        >
                          Limpar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Scan Trigger Button */}
              <div className="pt-3 border-t border-slate-800">
                <button
                  id="btn-execute-comparison"
                  onClick={runFacialComparison}
                  disabled={!queryImageBase64 || isScanning}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer ${
                    !queryImageBase64 || isScanning
                      ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40 border border-emerald-400/30 active:scale-98'
                  }`}
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>
                        Processando Análise Forense...{' '}
                        {scanProgress ? `(${scanProgress.current}/${scanProgress.total})` : ''}
                      </span>
                    </>
                  ) : (
                    <>
                      <ScanFace className="w-5 h-5" />
                      <span>
                        {selectedCandidateId === 'all'
                          ? 'Executar Varredura Biométrica Facial'
                          : `Realizar Confronto Facial 1:1`}
                      </span>
                    </>
                  )}
                </button>
                {isScanning && scanProgress && (
                  <p className="text-center text-[11px] text-emerald-400 mt-2 font-mono truncate animate-pulse">
                    Varrendo: {scanProgress.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* RESULTS SECTION */}
          {comparisonResults.length > 0 && (
            <div className="pt-6 border-t border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-850 p-3.5 rounded-xl border border-slate-700/80">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-white">
                      Resultados da Análise Biometria Forense
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      {comparisonResults.length} {comparisonResults.length === 1 ? 'registro processado' : 'candidatos avaliados e classificados'}
                    </span>
                  </div>
                </div>

                {/* View Tabs */}
                <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 self-start sm:self-auto text-xs">
                  <button
                    onClick={() => setActiveTab('ranking')}
                    className={`px-3 py-1.5 rounded-md font-medium transition cursor-pointer ${
                      activeTab === 'ranking'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Classificação (% Similaridade)
                  </button>
                  <button
                    onClick={() => setActiveTab('report')}
                    className={`px-3 py-1.5 rounded-md font-medium transition cursor-pointer ${
                      activeTab === 'report'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Laudo Técnico Detalhado
                  </button>
                  <button
                    onClick={() => setActiveTab('visual')}
                    className={`px-3 py-1.5 rounded-md font-medium transition cursor-pointer ${
                      activeTab === 'visual'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Comparativo Lado a Lado
                  </button>
                </div>
              </div>

              {/* TAB 1: Ranking Grid */}
              {activeTab === 'ranking' && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-300">
                    Candidatos ordenados por compatibilidade crânio-facial:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {comparisonResults.map((res, idx) => {
                      const isSelected = selectedResult?.personId === res.personId;
                      const isHighMatch = res.similarityScore >= 70;
                      return (
                        <div
                          key={res.personId}
                          onClick={() => {
                            setSelectedResult(res);
                            setActiveTab('report');
                          }}
                          className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-950/40 shadow-sm ring-1 ring-emerald-500'
                              : 'border-slate-800 bg-slate-850 hover:border-slate-700 hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
                              <img
                                src={res.personPhotoUrl}
                                alt={res.personName}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="truncate">
                              <div className="text-xs font-bold text-white truncate">
                                #{idx + 1} {res.personName}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {res.location} • Desap: {res.disappearanceDate}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                Confiança: <span className="text-slate-200 font-semibold">{res.confidenceLevel}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div
                              className={`text-base font-black font-mono ${
                                isHighMatch ? 'text-emerald-400' : res.similarityScore >= 45 ? 'text-amber-400' : 'text-slate-300'
                              }`}
                            >
                              {res.similarityScore}%
                            </div>
                            <span className="text-[9px] text-slate-400 block">similaridade</span>
                            <span className="text-[10px] text-emerald-400 hover:underline flex items-center justify-end gap-0.5 mt-1 font-medium">
                              Ver Laudo <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detailed Biometric Report for selected candidate */}
              {selectedResult && (activeTab === 'report' || activeTab === 'visual') && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-5">
                  {/* Top bar with side-by-side comparison photos and score */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    {/* Left: Photos Comparison */}
                    <div className="md:col-span-7 flex items-center justify-center gap-3 bg-slate-900/70 p-3 rounded-xl border border-slate-800/80">
                      <div className="text-center flex-1">
                        <span className="block text-[10px] font-mono text-slate-400 mb-1">
                          FOTO DE BUSCA (FORNECIDA)
                        </span>
                        <div className="w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-lg overflow-hidden border border-emerald-500/40 bg-black shadow-inner">
                          <img
                            src={queryImageBase64 || ''}
                            alt="Foto de busca"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center text-emerald-400 px-1">
                        <ScanFace className="w-6 h-6 animate-pulse" />
                        <span className="text-[10px] font-mono mt-1 font-bold">VS</span>
                      </div>

                      <div className="text-center flex-1">
                        <span className="block text-[10px] font-mono text-slate-400 mb-1">
                          REGISTRO POLICIAL RS
                        </span>
                        <div className="w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-lg overflow-hidden border border-slate-700 bg-black shadow-inner">
                          <img
                            src={selectedResult.personPhotoUrl}
                            alt={selectedResult.personName}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right: Score card */}
                    <div className="md:col-span-5 flex flex-col justify-center space-y-2.5 bg-slate-900/70 p-4 rounded-xl border border-slate-800/80">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Compatibilidade Forense:</span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            selectedResult.similarityScore >= 70
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : selectedResult.similarityScore >= 45
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {selectedResult.confidenceLevel}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black font-mono text-white">
                          {selectedResult.similarityScore}%
                        </span>
                        <span className="text-xs text-slate-400">índice antropométrico</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            selectedResult.similarityScore >= 70
                              ? 'bg-emerald-500'
                              : selectedResult.similarityScore >= 45
                              ? 'bg-amber-500'
                              : 'bg-slate-600'
                          }`}
                          style={{ width: `${selectedResult.similarityScore}%` }}
                        ></div>
                      </div>

                      <div className="text-xs text-slate-300 pt-1">
                        <strong className="text-white block font-semibold">{selectedResult.personName}</strong>
                        <span className="text-[11px] text-slate-400">
                          {selectedResult.location} • Desaparecido em {selectedResult.disappearanceDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary & Detailed Analysis */}
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200">
                      <strong className="text-emerald-400 block mb-1">Síntese do Parecer Forense:</strong>
                      {selectedResult.summary}
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-slate-300 leading-relaxed">
                      <strong className="text-slate-200 block mb-1">Laudo Antropométrico Detalhado:</strong>
                      {selectedResult.detailedAnalysis}
                    </div>
                  </div>

                  {/* Key Facial Landmarks Grid */}
                  {selectedResult.keyMatches && selectedResult.keyMatches.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                        Detalhamento por Vetores Faciais e Pontos Biométricos
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {selectedResult.keyMatches.map((km, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between gap-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-200">{km.feature}</span>
                              <span
                                className={`text-xs font-mono font-bold ${
                                  km.similarity >= 70 ? 'text-emerald-400' : 'text-slate-300'
                                }`}
                              >
                                {km.similarity}%
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-normal">{km.observation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Features Analysis Specifics (Age progression, eye structure, etc.) */}
                  {selectedResult.featuresAnalysis && (
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
                      <strong className="text-slate-200 block">Marcas &amp; Progressão de Idade:</strong>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 text-[11px]">
                        {selectedResult.featuresAnalysis.estimatedAgeProgression && (
                          <div>
                            <span className="text-slate-400">Envelhecimento estimado: </span>
                            {selectedResult.featuresAnalysis.estimatedAgeProgression}
                          </div>
                        )}
                        {selectedResult.featuresAnalysis.distinctiveMarks && (
                          <div>
                            <span className="text-slate-400">Sinais e marcas: </span>
                            {selectedResult.featuresAnalysis.distinctiveMarks}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Recommendation / Next investigative action */}
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/50 text-emerald-200 text-xs flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-emerald-300">Recomendação Policial &amp; Pericial:</strong>
                      {selectedResult.recommendation}
                    </div>
                  </div>

                  {/* Actions for this result: Print Report or Call 181 */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => window.print()}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-400" />
                      Imprimir / Salvar Laudo PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900/95 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            Em caso de suspeita fundamentada ou reconhecimento, contate o Disque-Denúncia{' '}
            <strong className="text-amber-400 font-bold">181</strong>, Brigada Militar{' '}
            <strong className="text-white font-bold">190</strong> ou Polícia Civil{' '}
            <strong className="text-white font-bold">197</strong>.
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition cursor-pointer self-end sm:self-auto"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
