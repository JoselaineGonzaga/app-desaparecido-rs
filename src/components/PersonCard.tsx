import React, { useState } from 'react';
import { MissingPerson } from '../types';
import { calculateAge } from '../data/missingPersons';
import { Calendar, MapPin, Sparkles, User, AlertCircle, ScanFace } from 'lucide-react';

interface PersonCardProps {
  person: MissingPerson;
  onSelectForBiometricMatch: (person: MissingPerson) => void;
  onViewDetails: (person: MissingPerson) => void;
}

export const PersonCard: React.FC<PersonCardProps> = ({
  person,
  onSelectForBiometricMatch,
  onViewDetails,
}) => {
  const [imgError, setImgError] = useState(false);
  const ageAtDisappearance = calculateAge(person.birthDate, person.disappearanceDate);
  const currentAge = calculateAge(person.birthDate);

  return (
    <div
      id={`person-card-${person.id}`}
      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group relative hover:border-slate-300"
    >
      {/* Image container */}
      <div className="relative aspect-4/3 bg-slate-100 overflow-hidden flex items-center justify-center">
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-100 p-4 text-center">
            <User className="w-12 h-12 text-slate-300 mb-1" />
            <span className="text-xs text-slate-500 font-medium">Imagem indisponível</span>
          </div>
        ) : (
          <img
            src={person.imageUrl}
            alt={person.name}
            onError={() => setImgError(true)}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        )}

        {/* Real photo / Silhouette badge */}
        <div className="absolute top-2.5 left-2.5">
          {person.hasRealPhoto ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600/90 backdrop-blur-xs text-white text-[11px] font-semibold shadow-xs">
              <ScanFace className="w-3 h-3" />
              Foto Real
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-700/80 backdrop-blur-xs text-slate-200 text-[11px] font-medium shadow-xs">
              Silhueta Policial
            </span>
          )}
        </div>

        {/* Location tag badge */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-xs font-medium truncate max-w-[80%]">
            <MapPin className="w-3 h-3 text-red-400 shrink-0" />
            <span className="truncate">{person.location}</span>
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/60 text-slate-300 backdrop-blur-xs">
            {person.id}
          </span>
        </div>
      </div>

      {/* Content details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-emerald-700 transition line-clamp-2 min-h-[2.5rem]">
            {person.name}
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Desaparecimento:</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                {person.disappearanceDate}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Nascimento:</span>
              <span className="font-medium text-slate-700">{person.birthDate}</span>
            </div>

            {ageAtDisappearance !== undefined && (
              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500">Idade no desaparecimento:</span>
                <span className="font-semibold text-slate-800">
                  {ageAtDisappearance} {ageAtDisappearance === 1 ? 'ano' : 'anos'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2">
          <button
            id={`btn-match-${person.id}`}
            onClick={() => onSelectForBiometricMatch(person)}
            className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ScanFace className="w-3.5 h-3.5" />
            <span>Comparar Face com esta Pessoa</span>
          </button>

          <button
            id={`btn-details-${person.id}`}
            onClick={() => onViewDetails(person)}
            className="w-full py-1.5 px-3 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition text-center cursor-pointer"
          >
            Ver ficha completa
          </button>
        </div>
      </div>
    </div>
  );
};
