import React, { useState, useRef } from 'react';
import { Upload, X, Check, AlertCircle, ShoppingBag, Plus } from 'lucide-react';
import { uploadInvoice, createExpense } from '../services/api';
import toast from 'react-hot-toast';

export default function ExpenseForm({ onExpenseAdded }) {
  const [formData, setFormData] = useState({
    shopName: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Food'
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOcrSuccessful, setIsOcrSuccessful] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file (PNG, JPG, JPEG).');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setIsOcrSuccessful(false); // Reset on new upload
      // Auto-trigger OCR extraction
      handleOCRProcess(file);
    }
  };

  const handleOCRProcess = async (file) => {
    setIsProcessing(true);
    setIsOcrSuccessful(false); // Reset before processing
    const data = new FormData();
    data.append('invoice', file);

    const toastId = toast.loading('OCR: Extracting bill details using Google Vision...');

    try {
      const response = await uploadInvoice(data);
      if (response.success && response.data) {
        const extracted = response.data;
        
        // Formulate date from response or today
        const formattedDate = extracted.date 
          ? new Date(extracted.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0];

        setFormData({
          shopName: extracted.shopName || '',
          amount: extracted.amount || '',
          date: formattedDate,
          category: extracted.category || 'Others'
        });

        setImageUrl(response.imageUrl || null);
        setIsOcrSuccessful(true); // Flag success!

        toast.success('Successfully extracted details via Gemini AI!', { id: toastId });
      } else {
        toast.error(response.message || 'OCR processing failed.', { id: toastId });
      }
    } catch (error) {
      console.error('OCR processing error:', error);
      const errorMsg = error.response?.data?.message || 'Failed to process bill image. Please enter manually.';
      toast.error(errorMsg, { id: toastId });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.shopName || !formData.amount || !formData.date) {
      toast.error('Please fill in all required fields.');
      return;
    }

    const toastId = toast.loading('Saving expense...');
    try {
      // Include the imageUrl returned by OCR in the final POST payload
      const response = await createExpense({ ...formData, imageUrl });
      if (response.success) {
        toast.success('Expense saved successfully!', { id: toastId });
        // Reset form
        setFormData({
          shopName: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          category: 'Food'
        });
        setImageFile(null);
        setImagePreview(null);
        setImageUrl(null);
        setIsOcrSuccessful(false); // Reset OCR state
        onExpenseAdded();
      } else {
        toast.error(response.message || 'Failed to save expense.', { id: toastId });
      }
    } catch (error) {
      console.error('Save expense error:', error);
      toast.error('Error saving expense.', { id: toastId });
    }
  };

  const removeSelectedImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageUrl(null);
    setIsOcrSuccessful(false); // Reset OCR state
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* OCR File Upload Panel */}
      <div className="glass p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden">
        <div>
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <Upload size={18} className="text-purple-400" /> AI Bill Uploader (OCR)
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Upload your receipt or bill image. Google Vision OCR + Gemini AI will instantly extract the shop name, amount, date, and category.
          </p>

          {!imagePreview ? (
            <div 
              onClick={() => fileInputRef.current.click()}
              className="border-2 border-dashed border-gray-800 hover:border-purple-500/50 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition duration-300 bg-gray-900/10 hover:bg-purple-500/5"
            >
              <Upload size={48} className="text-gray-500 mb-4 animate-bounce" />
              <p className="text-white font-medium text-sm">Drag & drop or Click to upload bill</p>
              <p className="text-gray-500 text-xs mt-1">Supports PNG, JPG, JPEG up to 5MB</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>
          ) : (
            <div className="relative rounded-2xl border border-gray-800 overflow-hidden bg-black/40 h-80 flex items-center justify-center">
              <img src={imagePreview} alt="Receipt Preview" className="max-h-full object-contain max-w-full" />
              
              {/* Animated Scan Line if processing */}
              {isProcessing && <div className="scanner-line"></div>}

              {/* Overlay if processing */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-white font-semibold text-sm mt-4 animate-pulse tracking-wide">Scanning receipt text...</p>
                  <p className="text-gray-400 text-xs mt-1">Calling Vision OCR + Gemini AI</p>
                </div>
              )}

              {/* Remove button */}
              {!isProcessing && (
                <button 
                  onClick={removeSelectedImage}
                  className="absolute top-3 right-3 p-1.5 bg-red-500/80 hover:bg-red-600 rounded-full text-white transition duration-200"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        {imagePreview && !isProcessing && isOcrSuccessful && (
          <div className="mt-6 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 flex items-start gap-3">
            <Check className="text-purple-400 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="text-white text-xs font-semibold">Bill Processed Successfully</p>
              <p className="text-gray-400 text-xs mt-0.5">Please review the extracted details in the form on the right and hit Save to finalize.</p>
            </div>
          </div>
        )}
      </div>

      {/* Manual & Auto-populated Form */}
      <div className="glass p-6 rounded-2xl shadow-xl border border-white/5">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <ShoppingBag size={18} className="text-blue-400" /> Expense Details
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Shop Name */}
          <div>
            <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Shop / Vendor Name *</label>
            <input 
              type="text" 
              name="shopName"
              value={formData.shopName}
              onChange={handleChange}
              placeholder="e.g., McDonald's, Walmart"
              required
              className="w-full bg-gray-900/60 border border-gray-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500 transition duration-300"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Amount (₹) *</label>
            <input 
              type="number" 
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              required
              min="0"
              step="any"
              className="w-full bg-gray-900/60 border border-gray-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500 transition duration-300"
            />
          </div>

          {/* Date & Category side by side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Transaction Date *</label>
              <input 
                type="date" 
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full bg-gray-900/60 border border-gray-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500 transition duration-300"
              />
            </div>

            <div>
              <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Category *</label>
              <select 
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-gray-900/60 border border-gray-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500 transition duration-300"
              >
                <option value="Food">Food</option>
                <option value="Travel">Travel</option>
                <option value="Shopping">Shopping</option>
                <option value="Utilities">Utilities</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health">Health</option>
                <option value="Housing">Housing</option>
                <option value="Education">Education</option>
                <option value="Subscription">Subscription</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isProcessing}
            className="w-full py-3.5 bg-gradient-purple-blue text-sm font-bold text-white rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition duration-300 hover:opacity-95 flex items-center justify-center gap-2"
          >
            <Plus size={18} /> Save Expense
          </button>
        </form>
      </div>
    </div>
  );
}
