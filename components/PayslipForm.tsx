import React, { useState, useEffect, useCallback } from 'react';
import { PayslipData, LineItem } from '../types';
import { generatePdf } from '../services/pdfGenerator';
import { PlusIcon, TrashIcon, DownloadIcon, EyeIcon } from './icons';

const initialFormData: PayslipData = {
  companyName: 'Zanvexis Automações',
  companyCnpj: '00.000.000/0001-00',
  employeeName: '',
  employeePosition: '',
  employeeCpf: '',
  payPeriod: new Date().toISOString().slice(0, 7), // YYYY-MM
  paymentDate: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
  earnings: [{ id: crypto.randomUUID(), description: 'Salário Base', value: 0 }],
  deductions: [],
  totalEarnings: 0,
  totalDeductions: 0,
  netSalary: 0,
};

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-slate-800/50 rounded-xl p-6 mb-8">
    <h3 className="text-2xl font-bold mb-6 border-b border-slate-700 pb-3 text-indigo-300">{title}</h3>
    {children}
  </div>
);

interface LineItemSectionProps {
  title: string;
  items: LineItem[];
  type: 'earnings' | 'deductions';
  onItemChange: (index: number, field: keyof LineItem, value: string | number) => void;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
}

const LineItemSection: React.FC<LineItemSectionProps> = ({ title, items, type, onItemChange, onAddItem, onRemoveItem }) => (
  <FormSection title={title}>
    {items.map((item, index) => (
      <div key={item.id} className="flex items-center gap-2 mb-2">
        <input
          type="text"
          placeholder="Descrição"
          value={item.description}
          onChange={e => onItemChange(index, 'description', e.target.value)}
          className="flex-grow bg-slate-700 border-slate-600 rounded-md py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 text-slate-200"
        />
        <input
          type="number"
          placeholder="Valor"
          value={item.value}
          onChange={e => onItemChange(index, 'value', parseFloat(e.target.value) || 0)}
          className="w-28 bg-slate-700 border-slate-600 rounded-md py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 text-slate-200"
        />
        <button onClick={() => onRemoveItem(index)} className="text-red-400 hover:text-red-300 p-2 rounded-md bg-slate-700/50 hover:bg-slate-700 transition">
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    ))}
    <button onClick={onAddItem} className="mt-4 flex items-center gap-2 text-sm font-semibold text-indigo-300 hover:text-indigo-200 transition">
      <PlusIcon className="w-5 h-5" /> Adicionar {title.slice(0, -1)}
    </button>
  </FormSection>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
  <div className="mb-4">
    <label htmlFor={id} className="block text-sm font-medium text-slate-400 mb-2">{label}</label>
    <input
      id={id}
      className="w-full bg-slate-800 border border-slate-700 rounded-md py-2 px-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
      {...props}
    />
  </div>
);

const PayslipForm: React.FC = () => {
  const [formData, setFormData] = useState<PayslipData>(initialFormData);

  const calculateTotals = useCallback(() => {
    const totalEarnings = formData.earnings.reduce((sum, item) => sum + Number(item.value || 0), 0);
    const totalDeductions = formData.deductions.reduce((sum, item) => sum + Number(item.value || 0), 0);
    const netSalary = totalEarnings - totalDeductions;
    setFormData(prev => ({ ...prev, totalEarnings, totalDeductions, netSalary }));
  }, [formData.earnings, formData.deductions]);

  useEffect(() => {
    calculateTotals();
  }, [calculateTotals]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleLineItemChange = <T extends 'earnings' | 'deductions'>(
    index: number,
    field: keyof LineItem,
    value: string | number,
    type: T
  ) => {
    const items = [...formData[type]];
    const item = { ...items[index], [field]: value };
    items[index] = item;
    setFormData(prev => ({ ...prev, [type]: items }));
  };
  
  const addLineItem = <T extends 'earnings' | 'deductions'>(type: T) => {
    const newItem: LineItem = { id: crypto.randomUUID(), description: '', value: 0 };
    setFormData(prev => ({ ...prev, [type]: [...prev[type], newItem] }));
  };

  const removeLineItem = <T extends 'earnings' | 'deductions'>(index: number, type: T) => {
    const items = formData[type].filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, [type]: items }));
  };
  
  const resetForm = () => {
    setFormData(initialFormData);
  };
  
  const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  
  return (
    <div className="max-w-4xl mx-auto">
      <FormSection title="Dados da Empresa">
        <div className="grid md:grid-cols-2 gap-x-6">
          <Input label="Nome da Empresa" id="companyName" name="companyName" value={formData.companyName} onChange={handleInputChange} />
          <Input label="CNPJ" id="companyCnpj" name="companyCnpj" value={formData.companyCnpj} onChange={handleInputChange} />
        </div>
      </FormSection>

      <FormSection title="Dados do Funcionário">
        <div className="grid md:grid-cols-2 gap-x-6">
            <Input label="Nome do Funcionário" id="employeeName" name="employeeName" value={formData.employeeName} onChange={handleInputChange} />
            <Input label="Cargo" id="employeePosition" name="employeePosition" value={formData.employeePosition} onChange={handleInputChange} />
            <Input label="CPF" id="employeeCpf" name="employeeCpf" value={formData.employeeCpf} onChange={handleInputChange} />
            <Input label="Período de Pagamento" id="payPeriod" name="payPeriod" type="month" value={formData.payPeriod} onChange={handleInputChange} />
        </div>
      </FormSection>
      
      <div className="grid md:grid-cols-2 gap-8">
        <LineItemSection
          title="Proventos"
          items={formData.earnings}
          type="earnings"
          onItemChange={(index, field, value) => handleLineItemChange(index, field, value, 'earnings')}
          onAddItem={() => addLineItem('earnings')}
          onRemoveItem={(index) => removeLineItem(index, 'earnings')}
        />
        <LineItemSection
          title="Descontos"
          items={formData.deductions}
          type="deductions"
          onItemChange={(index, field, value) => handleLineItemChange(index, field, value, 'deductions')}
          onAddItem={() => addLineItem('deductions')}
          onRemoveItem={(index) => removeLineItem(index, 'deductions')}
        />
      </div>

      <div className="bg-slate-800 rounded-xl p-6 mt-8">
        <h3 className="text-2xl font-bold mb-4 text-slate-200">Resumo</h3>
        <div className="grid md:grid-cols-3 gap-4 text-center">
            <div className="bg-slate-700/50 p-4 rounded-lg">
                <p className="text-sm text-green-400">Total de Proventos</p>
                <p className="text-2xl font-bold">{currencyFormatter.format(formData.totalEarnings)}</p>
            </div>
            <div className="bg-slate-700/50 p-4 rounded-lg">
                <p className="text-sm text-red-400">Total de Descontos</p>
                <p className="text-2xl font-bold">{currencyFormatter.format(formData.totalDeductions)}</p>
            </div>
            <div className="bg-slate-900 p-4 rounded-lg border border-indigo-500">
                <p className="text-sm text-indigo-300">Salário Líquido</p>
                <p className="text-2xl font-bold">{currencyFormatter.format(formData.netSalary)}</p>
            </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col sm:flex-row justify-end gap-4">
        <button onClick={resetForm} className="px-6 py-3 bg-slate-700 text-slate-300 font-bold rounded-lg hover:bg-slate-600 transition">
          Limpar Formulário
        </button>
        <button onClick={() => generatePdf(formData, 'preview')} className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-500 text-white font-bold rounded-lg hover:bg-indigo-600 transition">
          <EyeIcon className="w-5 h-5" /> Pré-visualizar
        </button>
        <button onClick={() => generatePdf(formData, 'download')} className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition">
          <DownloadIcon className="w-5 h-5" /> Baixar PDF
        </button>
      </div>
    </div>
  );
};

export default PayslipForm;