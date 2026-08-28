import React from 'react';
import { Search, Filter, MapPin, Image, UserCheck, ArrowUpDown, X } from 'lucide-react';

interface FiltersBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  cities: string[];
  photoFilter: 'all' | 'with_photo' | 'silhouette';
  onPhotoFilterChange: (filter: 'all' | 'with_photo' | 'silhouette') => void;
  genderFilter: 'all' | 'Masculino' | 'Feminino';
  onGenderFilterChange: (gender: 'all' | 'Masculino' | 'Feminino') => void;
  sortBy: 'date_desc' | 'date_asc' | 'name_asc';
  onSortByChange: (sort: 'date_desc' | 'date_asc' | 'name_asc') => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  totalFiltered: number;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedCity,
  onCityChange,
  cities,
  photoFilter,
  onPhotoFilterChange,
  genderFilter,
  onGenderFilterChange,
  sortBy,
  onSortByChange,
  onResetFilters,
  hasActiveFilters,
  totalFiltered,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
        {/* Search input */}
        <div className="lg:col-span-4 relative">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Buscar por Nome
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="input-search-name"
              type="text"
              placeholder="Digite o nome da pessoa..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* City Filter */}
        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Município / Localidade (RS)
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="select-city-filter"
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800 cursor-pointer"
            >
              <option value="all">Todas as Cidades ({cities.length})</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Photo type filter */}
        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Disponibilidade de Foto
          </label>
          <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
            <button
              id="btn-filter-photo-all"
              onClick={() => onPhotoFilterChange('all')}
              className={`flex-1 py-1.5 px-2 rounded-md font-medium transition text-center ${
                photoFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            <button
              id="btn-filter-photo-real"
              onClick={() => onPhotoFilterChange('with_photo')}
              className={`flex-1 py-1.5 px-2 rounded-md font-medium transition text-center flex items-center justify-center gap-1 ${
                photoFilter === 'with_photo'
                  ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Image className="w-3 h-3" />
              <span>Fotos Reais</span>
            </button>
          </div>
        </div>

        {/* Sort by */}
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Ordenação
          </label>
          <select
            id="select-sort-by"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as any)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800 cursor-pointer"
          >
            <option value="date_desc">Mais Recentes</option>
            <option value="date_asc">Mais Antigos</option>
            <option value="name_asc">Nome (A - Z)</option>
          </select>
        </div>
      </div>

      {/* Active filters status bar */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span>
            Exibindo <strong className="text-slate-900 font-semibold">{totalFiltered}</strong> registros encontrados
          </span>
          {photoFilter === 'with_photo' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px]">
              Apenas com fotos reais (Compatíveis com Biometria)
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="text-emerald-700 hover:text-emerald-800 font-medium hover:underline flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3 h-3" />
            Limpar todos os filtros
          </button>
        )}
      </div>
    </div>
  );
};
