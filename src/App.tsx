import React, { useState, useMemo } from 'react';
import { RAW_MISSING_PERSONS_DATA } from './data/missingPersons';
import { MissingPerson } from './types';
import { Header } from './components/Header';
import { FiltersBar } from './components/FiltersBar';
import { PersonCard } from './components/PersonCard';
import { BiometricScannerModal } from './components/BiometricScannerModal';
import { PersonDetailModal } from './components/PersonDetailModal';
import { NewRecordModal } from './components/NewRecordModal';
import {
  ScanFace,
  Shield,
  Search,
  Users,
  Camera,
  AlertCircle,
  HelpCircle,
  Info,
  PhoneCall,
  Sparkles
} from 'lucide-react';

export default function App() {
  const [persons, setPersons] = useState<MissingPerson[]>(RAW_MISSING_PERSONS_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [photoFilter, setPhotoFilter] = useState<'all' | 'with_photo' | 'silhouette'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'Masculino' | 'Feminino'>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'name_asc'>('date_desc');

  // Modal states
  const [isBiometricScannerOpen, setIsBiometricScannerOpen] = useState(false);
  const [targetMatchPerson, setTargetMatchPerson] = useState<MissingPerson | null>(null);
  const [detailPerson, setDetailPerson] = useState<MissingPerson | null>(null);
  const [isNewRecordOpen, setIsNewRecordOpen] = useState(false);

  // Helper: Normalize strings for accent-insensitive search
  const normalize = (text: string) =>
    (text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  // Extract unique cities
  const uniqueCities: string[] = useMemo(() => {
    const cities = Array.from(new Set(persons.map((p) => p.location).filter(Boolean))) as string[];
    return cities.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [persons]);

  // Filtered & Sorted Persons
  const filteredPersons = useMemo(() => {
    const normQuery = normalize(searchQuery);

    return persons
      .filter((p) => {
        // Multi-field text search
        if (normQuery) {
          const matchName = normalize(p.name).includes(normQuery);
          const matchLoc = normalize(p.location).includes(normQuery);
          const matchId = normalize(p.id).includes(normQuery);
          const matchDate = normalize(p.disappearanceDate).includes(normQuery);
          const matchBirth = normalize(p.birthDate).includes(normQuery);
          const matchGender = normalize(p.gender).includes(normQuery);
          
          if (!matchName && !matchLoc && !matchId && !matchDate && !matchBirth && !matchGender) {
            return false;
          }
        }

        // City filter
        if (selectedCity !== 'all' && p.location !== selectedCity) {
          return false;
        }

        // Photo filter
        if (photoFilter === 'with_photo' && !p.hasRealPhoto) {
          return false;
        }
        if (photoFilter === 'silhouette' && p.hasRealPhoto) {
          return false;
        }

        // Gender filter
        if (genderFilter !== 'all' && p.gender !== genderFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name_asc') {
          return a.name.localeCompare(b.name, 'pt-BR');
        }

        // Parse DD/MM/YYYY dates
        const parseDate = (dStr: string) => {
          const parts = dStr.split('/');
          if (parts.length === 3) {
            return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
          }
          return 0;
        };

        const timeA = parseDate(a.disappearanceDate);
        const timeB = parseDate(b.disappearanceDate);

        if (sortBy === 'date_asc') {
          return timeA - timeB;
        }
        // date_desc default
        return timeB - timeA;
      });
  }, [persons, searchQuery, selectedCity, photoFilter, genderFilter, sortBy]);

  const totalWithPhoto = useMemo(() => {
    return persons.filter((p) => p.hasRealPhoto).length;
  }, [persons]);

  const handleOpenBiometricScan = (person?: MissingPerson) => {
    setTargetMatchPerson(person || null);
    setIsBiometricScannerOpen(true);
  };

  const handleAddNewPerson = (newPerson: MissingPerson) => {
    setPersons((prev) => [newPerson, ...prev]);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('all');
    setPhotoFilter('all');
    setGenderFilter('all');
    setSortBy('date_desc');
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCity !== 'all' ||
    photoFilter !== 'all' ||
    genderFilter !== 'all' ||
    sortBy !== 'date_desc';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col antialiased">
      {/* Header Bar */}
      <Header
        totalRecords={persons.length}
        totalWithPhoto={totalWithPhoto}
        onOpenBiometricScan={() => handleOpenBiometricScan()}
        onOpenNewRecord={() => setIsNewRecordOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {/* Banner with biometric recognition callout */}
        <div className="bg-linear-to-r from-slate-900 via-slate-850 to-emerald-950 rounded-2xl p-5 sm:p-6 text-white mb-6 shadow-md border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              Tecnologia de Identificação Facial por Visão Computacional Forense
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Tem uma foto de alguém e quer verificar se está na lista de desaparecidos?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Carregue qualquer fotografia da pessoa ou use sua câmera para executar uma varredura
              biométrica antropométrica completa no banco de imagens oficial do Rio Grande do Sul.
            </p>
          </div>

          <button
            id="btn-banner-scan"
            onClick={() => handleOpenBiometricScan()}
            className="shrink-0 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/40 border border-emerald-400/30 transition flex items-center gap-2 cursor-pointer hover:scale-102"
          >
            <ScanFace className="w-5 h-5" />
            <span>Executar Reconhecimento Facial</span>
          </button>
        </div>

        {/* Filters and Search Bar */}
        <FiltersBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCity={selectedCity}
          onCityChange={setSelectedCity}
          cities={uniqueCities}
          photoFilter={photoFilter}
          onPhotoFilterChange={setPhotoFilter}
          genderFilter={genderFilter}
          onGenderFilterChange={setGenderFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onResetFilters={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
          totalFiltered={filteredPersons.length}
        />

        {/* Missing Persons Grid */}
        {filteredPersons.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredPersons.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                onSelectForBiometricMatch={(p) => handleOpenBiometricScan(p)}
                onViewDetails={(p) => setDetailPerson(p)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Nenhum registro encontrado</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Não encontramos pessoas desaparecidas com os filtros selecionados.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition cursor-pointer"
            >
              Limpar Filtros de Busca
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>
              Portal de Desaparecidos do Rio Grande do Sul • Reconhecimento Facial Biométrico IA
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>
              Polícia Civil RS: <strong className="text-white">197</strong>
            </span>
            <span>
              Brigada Militar: <strong className="text-white">190</strong>
            </span>
            <span>
              Disque-Denúncia RS: <strong className="text-amber-400">181</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Biometric Comparison Modal */}
      <BiometricScannerModal
        isOpen={isBiometricScannerOpen}
        onClose={() => setIsBiometricScannerOpen(false)}
        allPersons={persons}
        preSelectedPerson={targetMatchPerson}
        onSelectPerson={(p) => setTargetMatchPerson(p)}
      />

      {/* Person Detail Record Modal */}
      <PersonDetailModal
        person={detailPerson}
        onClose={() => setDetailPerson(null)}
        onSelectForBiometricMatch={(p) => handleOpenBiometricScan(p)}
      />

      {/* New Record Modal */}
      <NewRecordModal
        isOpen={isNewRecordOpen}
        onClose={() => setIsNewRecordOpen(false)}
        onAddPerson={handleAddNewPerson}
      />
    </div>
  );
}
