import React, { useState, useRef } from 'react';
import { MissingPerson } from '../types';
import { X, Upload, Plus, Camera, Shield, User, MapPin, Calendar } from 'lucide-react';

interface NewRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPerson: (person: MissingPerson) => void;
}

export const NewRecordModal: React.FC<NewRecordModalProps> = ({
  isOpen,
  onClose,
  onAddPerson,
}) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [disappearanceDate, setDisappearanceDate] = useState('');
  const [location, setLocation] = useState('Porto Alegre');
  const [gender, setGender] = useState<'Masculino' | 'Feminino' | 'Não informado'>('Masculino');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImageBase64(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Por favor, informe o nome completo da pessoa desaparecida.');
      return;
    }

    const newId = `RS-CUSTOM-${Date.now().toString().slice(-4)}`;
    const newPerson: MissingPerson = {
      id: newId,
      name: name.toUpperCase().trim(),
      birthDate: birthDate.trim() || 'Não informada',
      disappearanceDate: disappearanceDate.trim() || 'Recente',
      location: location.trim() || 'Rio Grande do Sul',
      imageUrl:
        imageBase64 ||
        (gender === 'Feminino'
          ? 'https://www.pc.rs.gov.br/themes/modelo-noticias2/images/outros/silhuetas_desaparecidos-02.png'
          : 'https://www.pc.rs.gov.br/themes/modelo-noticias2/images/outros/silhuetas_desaparecidos-01.png'),
      hasRealPhoto: Boolean(imageBase64),
      gender,
    };

    onAddPerson(newPerson);
    onClose();
    // reset form
    setName('');
    setBirthDate('');
    setDisappearanceDate('');
    setImageBase64(null);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg text-slate-900 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Plus className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold">Cadastrar Novo Registro de Desaparecido</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">
              {error}
            </div>
          )}

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Fotografia da Pessoa (Opcional, recomendada para biometria)
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-4 text-center cursor-pointer transition bg-slate-50 flex flex-col items-center justify-center"
            >
              {imageBase64 ? (
                <div className="relative">
                  <img
                    src={imageBase64}
                    alt="Preview"
                    className="w-24 h-24 object-cover rounded-lg shadow-xs"
                  />
                  <span className="text-[11px] text-emerald-700 font-semibold block mt-1">
                    Foto carregada (Clique para trocar)
                  </span>
                </div>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-slate-400 mb-1" />
                  <span className="text-xs font-semibold text-slate-700">
                    Clique para selecionar uma foto
                  </span>
                  <span className="text-[11px] text-slate-400">JPG, PNG ou WEBP</span>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          {/* Name input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: JOÃO DA SILVA"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800 uppercase"
            />
          </div>

          {/* Grid: Birth and Disappearance Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Data de Nascimento
              </label>
              <input
                type="text"
                placeholder="DD/MM/AAAA"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Data Desaparecimento
              </label>
              <input
                type="text"
                placeholder="DD/MM/AAAA"
                value={disappearanceDate}
                onChange={(e) => setDisappearanceDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800"
              />
            </div>
          </div>

          {/* Grid: Municipality and Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Município (RS)
              </label>
              <input
                type="text"
                placeholder="Ex: Porto Alegre, Caxias do Sul..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Gênero
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-slate-800 cursor-pointer"
              >
                <option value="Masculino">Masculino</option>
                <option value="Feminino">Feminino</option>
                <option value="Não informado">Não informado</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Salvar Registro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
