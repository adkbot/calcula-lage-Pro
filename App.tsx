
import React, { useState, useMemo, useCallback } from 'react';
import { Viga, ResultTab } from './types';
import Input from './components/Input';
import Button from './components/Button';
import ModuleCard from './components/ModuleCard';
import Tabs from './components/Tabs';

// Icons
const CubeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
const RulerIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 0h-4m4 0l-5-5" /></svg>;
const ChartBarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const AlertIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;

const TRACO_PRESETS = {
  '1:4:4.5': { areia: 4, brita: 4.5 },
  '1:3:4': { areia: 3, brita: 4 },
  '1:2.5:3.5': { areia: 2.5, brita: 3.5 },
};

const App: React.FC = () => {
  // Module 1: Laje State
  const [lajeArea, setLajeArea] = useState(0);
  const [capaEspessura, setCapaEspessura] = useState(5);
  const [trilhosComprimento, setTrilhosComprimento] = useState(0);
  const [trilhoLarguraBase, setTrilhoLarguraBase] = useState(12);
  const [trilhoAlturaConcreto, setTrilhoAlturaConcreto] = useState(8);

  // Module 2: Vigas State
  const [vigas, setVigas] = useState<Viga[]>([]);
  const [engasteAtivo, setEngasteAtivo] = useState(false);
  const [engasteLinearTotal, setEngasteLinearTotal] = useState(0);
  const [engasteLarguraMedia, setEngasteLarguraMedia] = useState(0);
  const [engasteAltura, setEngasteAltura] = useState(10);

  // Module 3: Resultado State
  const [activeTab, setActiveTab] = useState<ResultTab>('usinado');
  const [tracoSelecionado, setTracoSelecionado] = useState('1:4:4.5');
  const [tracoAreia, setTracoAreia] = useState(TRACO_PRESETS['1:4:4.5'].areia);
  const [tracoBrita, setTracoBrita] = useState(TRACO_PRESETS['1:4:4.5'].brita);
  const [tracoRendimento, setTracoRendimento] = useState(0.118);
  const [nextVigaId, setNextVigaId] = useState(1);

  const handleNumberChange = useCallback(
    (setter: React.Dispatch<React.SetStateAction<number>>) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setter(parseFloat(e.target.value) || 0);
      },
    []
  );
  
  // Calculations with useMemo
  const subtotalLaje = useMemo(() => {
    const volumeCapa = lajeArea * (capaEspessura / 100);
    const volumeNervuras = trilhosComprimento * (trilhoLarguraBase / 100) * (trilhoAlturaConcreto / 100);
    return volumeCapa + volumeNervuras;
  }, [lajeArea, capaEspessura, trilhosComprimento, trilhoLarguraBase, trilhoAlturaConcreto]);

  const subtotalVigas = useMemo(() => {
    const volumeVigasCompletas = vigas.reduce((acc, viga) => 
      acc + (viga.largura / 100) * (viga.altura / 100) * viga.comprimento * viga.quantidade
    , 0);
    const volumeEngaste = engasteAtivo ? (engasteLinearTotal * (engasteLarguraMedia / 100) * (engasteAltura / 100)) : 0;
    return volumeVigasCompletas + volumeEngaste;
  }, [vigas, engasteAtivo, engasteLinearTotal, engasteLarguraMedia, engasteAltura]);

  const volumeTotal = useMemo(() => subtotalLaje + subtotalVigas, [subtotalLaje, subtotalVigas]);

  // Viga handlers
  const addViga = useCallback(() => {
    setVigas(prev => [...prev, { id: nextVigaId, largura: 0, altura: 0, comprimento: 0, quantidade: 1 }]);
    setNextVigaId(prev => prev + 1);
  }, [nextVigaId]);

  const updateViga = useCallback((id: number, field: keyof Omit<Viga, 'id'>, value: number) => {
    setVigas(prev => prev.map(v => v.id === id ? { ...v, [field]: value } : v));
  }, []);

  const removeViga = useCallback((id: number) => {
    setVigas(prev => prev.filter(v => v.id !== id));
  }, []);

  const handleTraçoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value;
    setTracoSelecionado(key);
    if (key !== 'personalizado') {
      const preset = TRACO_PRESETS[key as keyof typeof TRACO_PRESETS];
      setTracoAreia(preset.areia);
      setTracoBrita(preset.brita);
    }
  };

  const renderVigaInputs = (viga: Viga) => (
    <div key={viga.id} className="p-4 border border-slate-200 rounded-lg space-y-3 bg-slate-50 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Largura" unit="cm" value={viga.largura} onChange={e => updateViga(viga.id, 'largura', parseFloat(e.target.value) || 0)} />
        <Input label="Altura" unit="cm" value={viga.altura} onChange={e => updateViga(viga.id, 'altura', parseFloat(e.target.value) || 0)} />
        <Input label="Comprimento" unit="m" value={viga.comprimento} onChange={e => updateViga(viga.id, 'comprimento', parseFloat(e.target.value) || 0)} />
        <Input label="Quantidade" unit="un" value={viga.quantidade} onChange={e => updateViga(viga.id, 'quantidade', parseInt(e.target.value) || 0)} />
      </div>
      <button onClick={() => removeViga(viga.id)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 transition">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen font-sans">
      <header className="bg-primary text-white shadow-md p-4 sm:p-6">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">CalculaLaje Pro</h1>
          <p className="mt-1 text-blue-200">A calculadora de volume de concreto mais precisa para sua obra.</p>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl p-4 space-y-6">
        {/* Módulo 1: Laje */}
        <ModuleCard title="Módulo 1: Laje" icon={<CubeIcon />} subtotal={subtotalLaje}>
          <p className="text-sm text-slate-600 -mt-2">Calcule o concreto da laje (capa + preenchimento das nervuras/trilhos).</p>
          <div className="space-y-4 pt-2">
            <h3 className="font-semibold text-lg text-slate-700 border-b pb-2">1.A: Capa de Concreto</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Área Total da Laje" unit="m²" value={lajeArea} onChange={handleNumberChange(setLajeArea)} />
              <Input label="Espessura da Capa" unit="cm" value={capaEspessura} onChange={handleNumberChange(setCapaEspessura)} />
            </div>
            <h3 className="font-semibold text-lg text-slate-700 border-b pb-2 pt-4">1.B: Nervuras (Vigotas/Trilhos)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="Comprimento Total dos Trilhos" unit="m" value={trilhosComprimento} onChange={handleNumberChange(setTrilhosComprimento)} info="Nº de trilhos × comprimento de cada um." />
              <Input label="Largura da Base do Trilho" unit="cm" value={trilhoLarguraBase} onChange={handleNumberChange(setTrilhoLarguraBase)} />
              <Input label="Altura do Concreto no Trilho" unit="cm" value={trilhoAlturaConcreto} onChange={handleNumberChange(setTrilhoAlturaConcreto)} />
            </div>
          </div>
        </ModuleCard>

        {/* Módulo 2: Vigas */}
        <ModuleCard title="Módulo 2: Vigas" icon={<RulerIcon />} subtotal={subtotalVigas}>
           <div className="space-y-4">
            <h3 className="font-semibold text-lg text-slate-700 border-b pb-2">2.A: Vigas Completas (Baldrame, etc.)</h3>
            {vigas.map(renderVigaInputs)}
            <Button onClick={addViga}>+ Adicionar Viga</Button>

            <h3 className="font-semibold text-lg text-slate-700 border-b pb-2 pt-4">2.B: Engaste/Travamento (Opcional)</h3>
            <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-md">
              <input type="checkbox" id="engaste" checked={engasteAtivo} onChange={e => setEngasteAtivo(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
              <label htmlFor="engaste" className="text-sm font-medium text-slate-700">Calcular apenas o engaste/travamento com a laje.</label>
            </div>
            {engasteAtivo && (
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <Input label="Metragem Linear Total" unit="m" value={engasteLinearTotal} onChange={handleNumberChange(setEngasteLinearTotal)} />
                <Input label="Largura Média" unit="cm" value={engasteLarguraMedia} onChange={handleNumberChange(setEngasteLarguraMedia)} />
                <Input label="Altura do Engaste" unit="cm" value={engasteAltura} onChange={handleNumberChange(setEngasteAltura)} />
              </div>
            )}
          </div>
        </ModuleCard>

        {/* Módulo 3: Resultado */}
        <ModuleCard title="Módulo 3: Resultado" icon={<ChartBarIcon />}>
          <div className="bg-primary text-white text-center p-4 rounded-lg shadow-inner">
            <p className="text-lg">Volume Total Calculado</p>
            <p className="text-5xl font-extrabold tracking-tight">{volumeTotal.toFixed(3)} m³</p>
          </div>
          <Tabs tabs={[{id: 'usinado', label: 'Concreto Usinado'}, {id: 'betoneira', label: 'Cálculo na Betoneira'}]} activeTab={activeTab} setActiveTab={setActiveTab as (id: string) => void} />
          <div className="pt-4">
            {activeTab === 'usinado' && (
              <div className="space-y-4">
                <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-4 rounded-r-lg">
                  <p className="font-semibold">Volume Recomendado para Pedido (+10%)</p>
                  <p className="text-3xl font-bold">{(volumeTotal * 1.1).toFixed(3)} m³</p>
                </div>
                <div role="alert" className="bg-amber-100 border-l-4 border-accent text-amber-800 p-4 rounded-r-lg flex items-start"><AlertIcon /><p><strong className="font-bold">Atenção:</strong> A matemática é simples, mas a execução não é. A margem de segurança de 10% é crucial para evitar transtornos.</p></div>
                <div role="alert" className="bg-amber-100 border-l-4 border-accent text-amber-800 p-4 rounded-r-lg flex items-start"><AlertIcon /><p><strong className="font-bold">IMPORTANTE:</strong> Nunca agende a entrega do concreto para o fim do dia. Se faltar, você não conseguirá pedir um complemento a tempo.</p></div>
              </div>
            )}
            {activeTab === 'betoneira' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Traço (Cimento:Areia:Brita)</label>
                    <select value={tracoSelecionado} onChange={handleTraçoChange} className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary">
                      {Object.keys(TRACO_PRESETS).map(key => <option key={key} value={key}>{key}</option>)}
                      <option value="personalizado">Personalizado</option>
                    </select>
                  </div>
                  <Input label="Rendimento por Traço" unit="m³" value={tracoRendimento} onChange={handleNumberChange(setTracoRendimento)} />
                </div>
                {tracoSelecionado === 'personalizado' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border">
                    <Input label="Latas de Areia por traço" unit="latas" value={tracoAreia} onChange={handleNumberChange(setTracoAreia)} />
                    <Input label="Latas de Brita por traço" unit="latas" value={tracoBrita} onChange={handleNumberChange(setTracoBrita)} />
                  </div>
                )}
                {volumeTotal > 0 && tracoRendimento > 0 && (
                  <div className="pt-4">
                    <h4 className="font-bold text-xl text-slate-800 mb-2">Lista de Materiais Necessários</h4>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2 text-slate-700">
                      <p>Nº de Traços: <strong className="text-xl text-green-800">{Math.ceil(volumeTotal / tracoRendimento)}</strong></p>
                      <ul className="list-disc list-inside space-y-1">
                        <li><strong>Cimento:</strong> {Math.ceil(volumeTotal / tracoRendimento)} sacos (50kg)</li>
                        <li><strong>Areia:</strong> {(Math.ceil(volumeTotal / tracoRendimento) * tracoAreia).toFixed(1)} latas <span className="text-sm text-slate-500">({((Math.ceil(volumeTotal / tracoRendimento) * tracoAreia) / 50).toFixed(2)} m³)</span></li>
                        <li><strong>Brita:</strong> {(Math.ceil(volumeTotal / tracoRendimento) * tracoBrita).toFixed(1)} latas <span className="text-sm text-slate-500">({((Math.ceil(volumeTotal / tracoRendimento) * tracoBrita) / 50).toFixed(2)} m³)</span></li>
                      </ul>
                       <p className="text-xs text-slate-500 pt-2">*Considerando 1 m³ ≈ 50 latas de 18L.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </ModuleCard>

      </main>
      <footer className="text-center p-4 mt-6 text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} CalculaLaje Pro. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
};

export default App;
