import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, Loader2, CheckCircle, Users, Split, User, AlertTriangle } from "lucide-react";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";
import { apiUrl } from "../utils/api";
import { formatINR } from "../utils/format";

export function UploadCard() {
  const { addReceipt } = useUser();
  const [mode, setMode] = useState('scan'); // 'scan' or 'manual'
  const [isDragging, setIsDragging] = useState(false);
  const [step, setStep] = useState('upload'); // upload, scanning, verify_scan, ownership_check, ownership_details, done, error
  const [file, setFile] = useState(null);

  // Data Model State
  const [totalAmount, setTotalAmount] = useState(0);
  const [userShare, setUserShare] = useState(0);
  const [isGroupExpense, setIsGroupExpense] = useState(null);
  const [splitType, setSplitType] = useState(null);
  const [numPeople, setNumPeople] = useState("2"); // raw input, so the field can be cleared while typing
  const peopleCount = Math.max(2, parseInt(numPeople, 10) || 2);
  const [customShare, setCustomShare] = useState("");

  // Extracted Items State
  const [extractedItems, setExtractedItems] = useState([]);

  // Error State
  const [scanFailed, setScanFailed] = useState(false); // OCR ran but found nothing usable
  const [errorMessage, setErrorMessage] = useState(null);
  const [pendingSave, setPendingSave] = useState(null); // last save attempt, for "Try again"

  const resetForm = () => {
    setStep('upload');
    setMode('scan');
    setFile(null);
    setTotalAmount(0);
    setUserShare(0);
    setIsGroupExpense(null);
    setSplitType(null);
    setNumPeople("2");
    setCustomShare("");
    setExtractedItems([]);
    setScanFailed(false);
    setErrorMessage(null);
    setPendingSave(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setScanFailed(false);
    setErrorMessage(null);
    setStep('scanning');

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch(apiUrl("/api/scan"), {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();

      const items = Array.isArray(data.items) ? data.items : [];
      const total = Number(data.total_amount) || 0;
      setExtractedItems(items);
      setTotalAmount(total);
      setScanFailed(items.length === 0 && total === 0);

      // Auto-detect if this was likely a shared expense
      if (typeof data.suggested_is_group === 'boolean') {
        setIsGroupExpense(data.suggested_is_group);
      }

      setStep('verify_scan');
    } catch (e) {
      console.error("Failed to scan file", e);
      setPendingSave(null);
      setErrorMessage("We couldn't reach the server to scan this receipt. Check your connection and try again, or enter it manually.");
      setStep('error');
    }
  };

  const submitFinalPayload = () => {
    setStep('ownership_check');
  };

  const handleOwnershipCheck = (isShared) => {
    setIsGroupExpense(isShared);
    if (isShared) {
      setStep('ownership_details');
    } else {
      setUserShare(totalAmount);
      setSplitType('none');
      finishUpload(totalAmount, 'none', false);
    }
  };

  const confirmOwnershipDetails = () => {
    let finalShare = 0;
    if (splitType === 'equal') {
      finalShare = totalAmount / peopleCount;
    } else if (splitType === 'custom') {
      finalShare = parseFloat(customShare) || 0;
    } else if (splitType === 'paid_for_all') {
      finalShare = totalAmount;
    }
    setUserShare(finalShare);
    finishUpload(finalShare, splitType, true);
  };

  const finishUpload = async (finalShare, type, isGroup) => {
    setPendingSave({ finalShare, type, isGroup });
    setErrorMessage(null);
    setStep('scanning'); // Brief loading before done

    try {
      const payload = {
        items: extractedItems,
        total_amount: totalAmount,
        source: mode === 'scan' ? 'ocr' : 'manual',
        is_group_expense: isGroup,
        user_share: finalShare,
        split_type: type
      };

      const res = await fetch(apiUrl("/api/scan"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      if (!data.receipt) throw new Error("Server did not return the saved receipt");

      setExtractedItems(data.receipt.items);
      setTotalAmount(data.receipt.total_amount);
      addReceipt(data.receipt);
    } catch (e) {
      console.error("Failed to submit receipt", e);
      setErrorMessage("Your receipt wasn't saved. Nothing has been lost on this screen, so you can try again.");
      setStep('error');
      return;
    }

    setPendingSave(null);
    setStep('done');
  };

  const renderUpload = () => {
    if (mode === 'manual') {
      return (
        <motion.div
          key="manual_entry"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="flex-1 flex flex-col h-full overflow-hidden"
        >
          <div className="overflow-y-auto custom-scrollbar flex-1 pr-2 space-y-4">
            <div>
              <label className="block text-sm text-text-muted mb-1">Total Amount (₹) *</label>
              <input
                type="number"
                value={totalAmount || ""}
                onChange={e => setTotalAmount(parseFloat(e.target.value) || 0)}
                className="w-full bg-background border border-border rounded-lg p-3 text-text-primary focus:outline-none focus:border-accent transition-colors"
                placeholder="0.00"
              />
            </div>

            <div className="bg-surface border border-border rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-medium text-text-primary">Items (Optional)</label>
                <button
                  onClick={() => setExtractedItems([...extractedItems, { name: "", price: 0, category: "General" }])}
                  className="text-xs text-accent hover:underline px-2 py-1 bg-accent/10 rounded-md"
                >
                  + Add Item
                </button>
              </div>

              {extractedItems.length === 0 && (
                <p className="text-xs text-text-muted text-center py-2">No items added.</p>
              )}

              <div className="space-y-2">
                {extractedItems.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center bg-background p-2 rounded-lg border border-border">
                    <input
                      type="text"
                      placeholder="Name"
                      value={item.name}
                      onChange={e => {
                        const newItems = [...extractedItems];
                        newItems[idx].name = e.target.value;
                        setExtractedItems(newItems);
                      }}
                      className="flex-1 bg-transparent border-none focus:outline-none text-sm text-text-primary min-w-0"
                    />
                    <div className="flex items-center bg-surface rounded-md px-2 border border-border w-24 shrink-0">
                      <span className="text-text-muted text-sm">₹</span>
                      <input
                        type="number"
                        placeholder="0"
                        value={item.price || ""}
                        onChange={e => {
                          const newItems = [...extractedItems];
                          newItems[idx].price = parseFloat(e.target.value) || 0;
                          setExtractedItems(newItems);
                        }}
                        className="w-full bg-transparent border-none focus:outline-none p-1 text-sm text-text-primary text-right"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExtractedItems(extractedItems.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${item.name || "item"}`}
                      className="text-text-muted hover:text-danger hover:bg-danger/10 rounded-md transition-colors w-9 h-9 shrink-0 flex items-center justify-center text-lg"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            disabled={!totalAmount}
            onClick={submitFinalPayload}
            className="w-full mt-4 py-3 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 disabled:opacity-50 transition-all shrink-0"
          >
            Continue
          </button>
        </motion.div>
      );
    }

    return (
      <motion.div
        key="upload"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        className={cn(
          "flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-colors duration-300 p-8",
          isDragging ? "border-accent bg-accent/5" : "border-border hover:border-info/50 hover:bg-surface"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="p-4 bg-secondary rounded-full mb-4 group-hover:scale-110 transition-transform">
          <UploadCloud className={cn("w-8 h-8", isDragging ? "text-accent" : "text-info")} />
        </div>
        <p className="text-text-primary font-medium text-center mb-1">
          Drag & drop your receipt
        </p>
        <p className="text-text-muted text-sm text-center mb-4">
          or click to browse
        </p>

        <label className="cursor-pointer">
          <span className="bg-surface hover:bg-secondary border border-border px-6 py-2 rounded-lg text-sm font-medium transition-colors">
            Select File
          </span>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); e.target.value = ""; }}
          />
        </label>
      </motion.div>
    );
  };

  const renderVerifyScan = () => (
    <motion.div
      key="verify_scan"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="flex-1 flex flex-col items-center justify-center border border-border rounded-xl p-6 bg-surface relative"
    >
      <div className="p-4 bg-accent/20 rounded-full mb-4">
        <CheckCircle className="w-10 h-10 text-accent" />
      </div>

      {scanFailed ? (
        <div className="bg-danger/10 border border-danger/30 rounded-lg p-3 mb-4 w-full flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <p className="text-sm text-text-primary text-left">
            We couldn't read any items or a total from this image. Type the total below, or enter the receipt manually.
          </p>
        </div>
      ) : (
        <p className="text-text-muted mb-2 text-center">
          Scan successful. {extractedItems.length} item{extractedItems.length === 1 ? "" : "s"} found. Verify total:
        </p>
      )}

      <div className="flex items-center justify-center gap-2 mb-6">
        <span className="text-2xl font-syne font-bold text-text-primary">₹</span>
        <input
          type="number"
          value={totalAmount || ""}
          onChange={(e) => setTotalAmount(parseFloat(e.target.value) || 0)}
          className="bg-background border border-border rounded-lg p-2 text-2xl font-syne font-bold text-text-primary focus:outline-none focus:border-accent w-40 text-center"
        />
      </div>

      <p className="text-sm text-text-muted mb-6">
        Not accurate?{" "}
        <button
          onClick={() => { setMode('manual'); setStep('upload'); }}
          className="text-accent hover:underline font-medium"
        >
          Enter manually
        </button>
      </p>

      <button
        disabled={!totalAmount}
        onClick={submitFinalPayload}
        className="w-full py-3 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 shadow-[0_0_15px_rgba(127,255,110,0.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        Confirm & Continue
      </button>
    </motion.div>
  );

  const renderScanning = () => (
    <motion.div
      key="scanning"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="flex-1 flex flex-col items-center justify-center border border-border rounded-xl p-6 bg-surface relative overflow-hidden"
    >
      <motion.div
        className="absolute top-0 left-0 w-full h-1 bg-accent shadow-[0_0_10px_#7fff6e]"
        animate={{ top: ["0%", "100%", "0%"] }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
      />
      <div className="relative mb-4">
        <div className="p-4 bg-secondary rounded-full">
          <FileText className="w-10 h-10 text-accent" />
        </div>
        <motion.div
          className="absolute inset-0 border-2 border-accent rounded-full"
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />
      </div>

      <h3 className="font-medium text-text-primary truncate w-full text-center mb-1">
        {file ? file.name : "Processing Data"}
      </h3>
      <p className="text-sm text-text-muted mb-6">
        {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Analyzing inputs"}
      </p>

      <div className="w-full py-3 rounded-lg font-syne font-bold flex items-center justify-center gap-2 bg-secondary text-text-muted">
        <Loader2 className="w-5 h-5 animate-spin" />
        Analyzing Intelligence...
      </div>
    </motion.div>
  );

  const renderOwnershipCheck = () => (
    <motion.div
      key="ownership_check"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex flex-col items-center justify-center border border-border rounded-xl p-6 bg-surface relative"
    >
      <div className="p-4 bg-accent/20 rounded-full mb-4">
        <CheckCircle className="w-10 h-10 text-accent" />
      </div>
      <h3 className="text-3xl font-syne font-bold text-text-primary mb-2">
        {formatINR(totalAmount)}
      </h3>
      <p className="text-text-muted mb-8 text-center">{extractedItems.length} item{extractedItems.length === 1 ? "" : "s"} on this receipt.</p>

      <h4 className="text-lg font-medium text-text-primary mb-4">Was this a shared expense?</h4>
      
      {isGroupExpense === true && (
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 mb-6 w-full flex items-start gap-3">
          <div className="text-accent mt-0.5">✨</div>
          <p className="text-sm text-text-primary text-left">
            <span className="font-semibold text-accent">AI Suggestion:</span> This looks like a group expense based on the multiple snack/food items extracted.
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full">
        <button
          onClick={() => handleOwnershipCheck(false)}
          className="flex-1 py-3 rounded-lg border border-border hover:bg-secondary hover:border-info/50 transition-all text-text-primary font-medium min-h-[44px]"
        >
          No, just me
        </button>
        <button
          onClick={() => handleOwnershipCheck(true)}
          className="flex-1 py-3 rounded-lg bg-accent text-[#000] hover:bg-accent/90 shadow-[0_0_15px_rgba(127,255,110,0.3)] font-medium transition-all min-h-[44px]"
        >
          Yes, shared
        </button>
      </div>

      <button
        type="button"
        onClick={() => setStep(mode === 'manual' ? 'upload' : 'verify_scan')}
        className="mt-4 text-sm text-text-muted hover:text-text-primary transition-colors min-h-[40px] px-3"
      >
        ← Back
      </button>
    </motion.div>
  );

  const renderOwnershipDetails = () => (
    <motion.div
      key="ownership_details"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col border border-border rounded-xl p-6 bg-surface relative"
    >
      <h3 className="text-lg font-medium text-text-primary mb-6 text-center">How should this be split?</h3>

      <div className="space-y-3 mb-6">
        {[
          { id: 'equal', icon: Users, label: 'Split equally' },
          { id: 'custom', icon: Split, label: 'Custom split' },
          { id: 'paid_for_all', icon: User, label: 'I paid for everyone' }
        ].map(option => (
          <button
            key={option.id}
            onClick={() => setSplitType(option.id)}
            className={cn(
              "w-full flex items-center gap-3 p-4 rounded-lg border transition-all text-left",
              splitType === option.id
                ? "border-accent bg-accent/10 text-accent"
                : "border-border hover:bg-secondary text-text-primary"
            )}
          >
            <option.icon className={cn("w-5 h-5", splitType === option.id ? "text-accent" : "text-info")} />
            <span className="font-medium">{option.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {splitType === 'equal' && (
          <motion.div
            key="equal-inputs"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 space-y-4 overflow-hidden"
          >
            <div>
              <label htmlFor="split-people" className="block text-sm text-text-muted mb-2">Number of people (including you)</label>
              <input
                id="split-people"
                type="number"
                inputMode="numeric"
                min="2"
                value={numPeople}
                onChange={e => setNumPeople(e.target.value)}
                onBlur={() => setNumPeople(String(peopleCount))}
                className="w-full bg-background border border-border rounded-lg p-3 text-text-primary focus:outline-none focus:border-accent transition-colors"
              />
            </div>
            <div className="p-4 bg-background rounded-lg border border-border flex justify-between items-center">
              <span className="text-text-muted">Your Share</span>
              <span className="text-xl font-syne font-bold text-accent">
                {formatINR(totalAmount / peopleCount)}
              </span>
            </div>
          </motion.div>
        )}

        {splitType === 'custom' && (
          <motion.div
            key="custom-inputs"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <label className="block text-sm text-text-muted mb-2">Your share amount (₹)</label>
            <input
              type="number"
              step="0.01"
              value={customShare}
              onChange={e => setCustomShare(e.target.value)}
              placeholder="0.00"
              className="w-full bg-background border border-border rounded-lg p-3 text-text-primary focus:outline-none focus:border-accent transition-colors"
            />
          </motion.div>
        )}

        {splitType === 'paid_for_all' && (
          <motion.div
            key="paid-inputs"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <div className="p-4 bg-background rounded-lg border border-border space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-text-muted">Total Paid</span>
                <span className="text-text-primary font-medium">{formatINR(totalAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-t border-border pt-3">
                <span className="text-text-muted">Group tracking</span>
                <span className="text-info font-medium flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Enabled
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        disabled={!splitType || (splitType === 'custom' && !customShare)}
        onClick={confirmOwnershipDetails}
        className="w-full py-3 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 shadow-[0_0_15px_rgba(127,255,110,0.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-auto"
      >
        Save Expense Data
      </button>
      <button
        type="button"
        onClick={() => setStep('ownership_check')}
        className="mt-2 text-sm text-text-muted hover:text-text-primary transition-colors min-h-[40px] self-center px-3"
      >
        ← Back
      </button>
    </motion.div>
  );

  const renderError = () => (
    <motion.div
      key="error"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="flex-1 flex flex-col items-center justify-center border border-danger/30 rounded-xl p-6 bg-surface"
    >
      <div className="p-4 bg-danger/10 rounded-full mb-4">
        <AlertTriangle className="w-10 h-10 text-danger" />
      </div>
      <h3 className="text-xl font-syne font-bold text-text-primary mb-2 text-center">Something went wrong</h3>
      <p className="text-sm text-text-muted mb-6 text-center max-w-sm">{errorMessage}</p>

      <div className="flex flex-col sm:flex-row gap-3 w-full">
        {pendingSave ? (
          <button
            onClick={() => finishUpload(pendingSave.finalShare, pendingSave.type, pendingSave.isGroup)}
            className="flex-1 py-3 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 transition-all min-h-[44px]"
          >
            Try again
          </button>
        ) : (
          <button
            onClick={() => (file ? handleFile(file) : resetForm())}
            className="flex-1 py-3 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 transition-all min-h-[44px]"
          >
            Try again
          </button>
        )}
        {!pendingSave && (
          <button
            onClick={() => { setErrorMessage(null); setMode('manual'); setStep('upload'); }}
            className="flex-1 py-3 rounded-lg border border-border hover:bg-secondary text-text-primary font-medium transition-all min-h-[44px]"
          >
            Enter manually
          </button>
        )}
        <button
          onClick={resetForm}
          className="flex-1 py-3 rounded-lg border border-border hover:bg-secondary text-text-muted font-medium transition-all min-h-[44px]"
        >
          Start over
        </button>
      </div>
    </motion.div>
  );

  const renderDone = () => {

    return (
      <motion.div
        key="done"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 flex flex-col items-center justify-center border border-border rounded-xl p-6 bg-surface overflow-y-auto custom-scrollbar"
      >
        <div className="p-4 bg-accent/20 rounded-full mb-4 shrink-0">
          <CheckCircle className="w-12 h-12 text-accent" />
        </div>
        <h3 className="text-2xl font-syne font-bold text-text-primary mb-6">Saved!</h3>

        <div className="w-full p-4 bg-background rounded-lg border border-border text-sm space-y-3 mt-auto shrink-0">
          <div className="flex justify-between items-center">
            <span className="text-text-muted">Total Amount</span>
            <span className="text-text-primary font-medium">{formatINR(totalAmount)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-muted">Your Share</span>
            <span className="text-accent font-bold text-lg">{formatINR(userShare ?? 0)}</span>
          </div>
          <div className="flex justify-between items-center border-t border-border pt-3 mt-1">
            <span className="text-text-muted">Type</span>
            <span className="text-text-primary capitalize bg-secondary px-2 py-1 rounded">
              {isGroupExpense ? splitType?.replace(/_/g, ' ') : 'Personal'}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full mt-4 shrink-0">
          <button
            type="button"
            onClick={resetForm}
            className="flex-1 py-3 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 transition-all min-h-[44px]"
          >
            Scan another
          </button>
          <Link
            to="/insights"
            className="flex-1 py-3 rounded-lg border border-border hover:bg-secondary text-text-primary font-medium transition-all min-h-[44px] flex items-center justify-center"
          >
            View insights
          </Link>
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 sm:p-6 flex flex-col min-h-[520px] md:min-h-[600px] hover:glow-border transition-shadow duration-300 w-full overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h2 className="text-lg sm:text-xl text-text-primary font-syne font-semibold">Upload Receipt</h2>
      </div>

      {step === 'upload' && (
        <div className="flex bg-secondary p-1 rounded-lg w-full mb-4 shrink-0 shadow-inner">
          <button
            onClick={() => setMode('scan')}
            className={cn("flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-all min-h-[40px]", mode === 'scan' ? "bg-surface shadow border border-border text-accent" : "text-text-muted hover:text-text-primary")}
          >
            Scan Receipt
          </button>
          <button
            onClick={() => setMode('manual')}
            className={cn("flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-all min-h-[40px]", mode === 'manual' ? "bg-surface shadow border border-border text-accent" : "text-text-muted hover:text-text-primary")}
          >
            Enter Manually
          </button>
        </div>
      )}

      <div className="flex-1 relative flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          {step === 'upload' && renderUpload()}
          {step === 'scanning' && renderScanning()}
          {step === 'verify_scan' && renderVerifyScan()}
          {step === 'ownership_check' && renderOwnershipCheck()}
          {step === 'ownership_details' && renderOwnershipDetails()}
          {step === 'done' && renderDone()}
          {step === 'error' && renderError()}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
