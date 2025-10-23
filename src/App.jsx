// src/App.jsx
import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Wallet,
  Receipt,
  PlusCircle,
  Edit,
  Trash2,
  ArrowLeft,
  Target,
  BarChart3,
} from "lucide-react";
import "./index.css";

// Sai Teja's Code

// Helper functions
const getMonthName = (monthIndex) => {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return months[monthIndex];
};

const getMonthIndex = (monthName) => {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return months.indexOf(monthName);
};

const formatDateForInput = (date) => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatToDDMMYY = (date) => {
  if (!date) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);
  return `${day}-${month}-${year}`;
};

// Local Storage Service
const StorageService = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error("Error reading from localStorage:", error);
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error writing to localStorage:", error);
    }
  },
};

// ProgressBar Component
const ProgressBar = ({
  label,
  current,
  target,
  unit = "₹",
  showPercentage = true,
}) => {
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const progressColor =
    percentage < 50
      ? "bg-blue-500"
      : percentage < 85
      ? "bg-yellow-500"
      : "bg-green-500";

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <div className="text-right">
          <span className="text-sm font-bold text-gray-900">
            {unit}
            {current.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </span>
          <span className="text-xs text-gray-500 ml-1">
            / {unit}
            {target.toLocaleString("en-IN")}
          </span>
          {showPercentage && (
            <span className="text-xs font-semibold text-blue-600 ml-2">
              ({percentage.toFixed(1)}%)
            </span>
          )}
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full transition-all duration-500 ${progressColor}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

// Card Statistics Component
const CardStatistics = ({ card, spends }) => {
  // const calculateCurrentStatementCycle = (card, spends) => {
  //   const today = new Date();
  //   const statementDay = parseInt(card.statementDate, 10);

  //   let cycleStartDate = new Date(
  //     today.getFullYear(),
  //     today.getMonth(),
  //     statementDay
  //   );
  //   let cycleEndDate = new Date(
  //     today.getFullYear(),
  //     today.getMonth() + 1,
  //     statementDay - 1
  //   );

  //   if (today.getDate() < statementDay) {
  //     cycleStartDate.setMonth(cycleStartDate.getMonth() - 1);
  //     cycleEndDate.setMonth(cycleEndDate.getMonth() - 1);
  //   }

  //   // NEW: filter spends for this card only
  //   const cardSpends = spends.filter((spend) => spend.cardId === card.id);
  //   const periodSpends = cardSpends.reduce((sum, spend) => {
  //     const spendDate = new Date(spend.date);
  //     if (spendDate >= cycleStartDate && spendDate <= cycleEndDate) {
  //       return sum + parseFloat(spend.amount);
  //     }
  //     return sum;
  //   }, 0);
  // };

  const calculateCurrentStatementCycle = (card, spends) => {
    const today = new Date();
    const statementDay = parseInt(card.statementDate, 10);

    let cycleStartDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      statementDay
    );
    let cycleEndDate = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      statementDay - 1
    );

    if (today.getDate() < statementDay) {
      cycleStartDate.setMonth(cycleStartDate.getMonth() - 1);
      cycleEndDate.setMonth(cycleEndDate.getMonth() - 1);
    }

    const cardSpends = spends.filter((spend) => spend.cardId === card.id);
    const periodSpends = cardSpends.reduce((sum, spend) => {
      const spendDate = new Date(spend.date);
      if (spendDate >= cycleStartDate && spendDate <= cycleEndDate) {
        return sum + parseFloat(spend.amount);
      }
      return sum;
    }, 0);

    const cycleLabel = `${cycleStartDate.toLocaleString("default", {
      month: "short",
    })} ${cycleStartDate.getDate()} - ${cycleEndDate.toLocaleString("default", {
      month: "short",
    })} ${cycleEndDate.getDate()}`;

    // return the result
    return {
      totalSpends: periodSpends,
      cycle: cycleLabel,
    };
  };

  const calculateCardSpends = (card, spends) => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startMonthIndex = getMonthIndex(card.cycleStartingMon);

    const cardSpends = spends.filter((spend) => spend.cardId === card.id);

    const calculateCycle = (monthsInCycle) => {
      let cycleStartDate = new Date(currentYear, startMonthIndex, 1);

      if (now.getMonth() < startMonthIndex) {
        cycleStartDate.setFullYear(now.getFullYear() - 1);
      }

      while (cycleStartDate < now) {
        const nextCycleStartDate = new Date(cycleStartDate);
        nextCycleStartDate.setMonth(cycleStartDate.getMonth() + monthsInCycle);
        if (nextCycleStartDate > now) {
          break;
        }
        cycleStartDate = nextCycleStartDate;
      }

      let cycleEndDate = new Date(cycleStartDate);
      cycleEndDate.setMonth(cycleStartDate.getMonth() + monthsInCycle);
      cycleEndDate.setDate(cycleEndDate.getDate() - 1);

      const periodSpends = cardSpends.reduce((sum, spend) => {
        const spendDate = new Date(spend.date);
        if (
          spendDate &&
          spendDate >= cycleStartDate &&
          spendDate <= cycleEndDate
        ) {
          return sum + parseFloat(spend.amount);
        }
        return sum;
      }, 0);

      const startMonth = getMonthName(cycleStartDate.getMonth());
      const startYear = cycleStartDate.getFullYear();
      const endMonth = getMonthName(cycleEndDate.getMonth());
      const endYear = cycleEndDate.getFullYear();
      const cycleString = `${startMonth} ${startYear} - ${endMonth} ${endYear}`;

      return { totalSpends: periodSpends, cycle: cycleString };
    };

    const calculateTotalYearlySpends = () => {
      const startOfYear = new Date(currentYear, 0, 1);
      const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59);

      const periodSpends = cardSpends.reduce((sum, spend) => {
        const spendDate = new Date(spend.date);
        if (spendDate && spendDate >= startOfYear && spendDate <= endOfYear) {
          return sum + parseFloat(spend.amount);
        }
        return sum;
      }, 0);

      return {
        totalSpends: periodSpends,
        cycle: `Jan ${currentYear} - Dec ${currentYear}`,
      };
    };

    const annual = calculateCycle(12);
    const half = calculateCycle(6);
    const quarterly = calculateCycle(3);
    const currentCycle = calculateCurrentStatementCycle(card, spends);
    const totalYearly = calculateTotalYearlySpends();

    return { annual, half, quarterly, currentCycle, totalYearly };
  };

  const stats = calculateCardSpends(card, spends);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
          <div className="text-blue-600 text-xs font-semibold">
            Current Cycle
          </div>
          <div className="text-lg font-bold text-gray-900">
            ₹{stats.currentCycle.totalSpends.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-gray-500">
            {stats.currentCycle.cycle}
          </div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg border border-green-100">
          <div className="text-green-600 text-xs font-semibold">
            Annual Progress
          </div>
          <div className="text-lg font-bold text-gray-900">
            ₹{stats.annual.totalSpends.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-gray-500">{stats.annual.cycle}</div>
        </div>
      </div>

      <div className="space-y-4">
        <ProgressBar
          label={`Current Cycle (${stats.currentCycle.cycle})`}
          current={stats.currentCycle.totalSpends}
          target={parseFloat(card.totalLimit)}
        />
        <ProgressBar
          label="Quarterly Target"
          current={stats.quarterly.totalSpends}
          target={parseFloat(card.quarterlyTarget)}
        />
        <ProgressBar
          label="Half-Yearly Target"
          current={stats.half.totalSpends}
          target={parseFloat(card.halfYearlyTarget)}
        />
        <ProgressBar
          label="Annual Fee Waiver"
          current={stats.annual.totalSpends}
          target={parseFloat(card.annualFeeWaiverTarget)}
        />
      </div>

      {stats.annual.totalSpends >= card.annualFeeWaiverTarget && (
        <div className="bg-green-100 border border-green-200 rounded-lg p-4 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Target className="text-green-600" size={20} />
            <span className="text-green-800 font-semibold">
              🎉 Congratulations! You've achieved the annual fee waiver target!
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

// Modal Component
const Modal = ({ show, title, message, onConfirm, onCancel }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-6 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">
          &#8203;
        </span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  {title}
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">{message}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={onConfirm}
            >
              Confirm
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:w-auto sm:text-sm"
              onClick={onCancel}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const [masterData, setMasterData] = useState([]);
  const [spends, setSpends] = useState([]);
  const [view, setView] = useState("overview");
  const [editingCardId, setEditingCardId] = useState(null);
  const [editingSpendId, setEditingSpendId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: "",
    message: "",
    onConfirm: null,
  });
  const [selectedCardId, setSelectedCardId] = useState("");

  const selectedCard = masterData.find((card) => card.id === selectedCardId);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // State for forms
  const [masterFormData, setMasterFormData] = useState({
    bank: "",
    cardName: "",
    last4Digits: "",
    statementDate: "",
    dueDate: "",
    totalLimit: "",
    annualCharges: "",
    quarterlyTarget: "",
    halfYearlyTarget: "",
    annualFeeWaiverTarget: "",
    cycleStartingMon: "Jan",
  });

  const [spendFormData, setSpendFormData] = useState({
    cardId: "",
    amount: "",
    date: formatDateForInput(new Date()),
    remarks: "",
  });

  // useEffect(() => {
  //   const savedMasterData = StorageService.get("creditCardMasterData");
  //   const savedSpends = StorageService.get("creditCardSpends");
  //   const savedSelectedCard = StorageService.get("selectedCardId");

  //   setMasterData(savedMasterData || []);
  //   setSpends(savedSpends || []);
  //   setSelectedCardId(savedSelectedCard || (savedMasterData?.[0]?.id ?? ""));
  // }, []);

  // Persist on change

  useEffect(() => {
    try {
      const savedMasterData =
        JSON.parse(localStorage.getItem("creditCardMasterData")) || [];
      const savedSpends =
        JSON.parse(localStorage.getItem("creditCardSpends")) || [];
      const savedSelectedCard = localStorage.getItem("selectedCardId") || "";

      console.log("Loaded from localStorage:", {
        savedMasterData,
        savedSpends,
        savedSelectedCard,
      });

      setMasterData(savedMasterData);
      setSpends(savedSpends);
      setSelectedCardId(savedSelectedCard || savedMasterData[0]?.id || "");
    } catch (err) {
      console.error("Error loading data:", err);
    }
  }, []);

  // useEffect(() => {
  //   StorageService.set("creditCardMasterData", masterData);
  // }, [masterData]);

  // useEffect(() => {
  //   StorageService.set("creditCardSpends", spends);
  // }, [spends]);

  // useEffect(() => {
  //   if (selectedCardId) StorageService.set("selectedCardId", selectedCardId);
  // }, [selectedCardId]);

  useEffect(() => {
    if (masterData.length) {
      localStorage.setItem("creditCardMasterData", JSON.stringify(masterData));
    }
  }, [masterData]);

  useEffect(() => {
    if (spends.length) {
      localStorage.setItem("creditCardSpends", JSON.stringify(spends));
    }
  }, [spends]);

  useEffect(() => {
    if (selectedCardId) {
      localStorage.setItem("selectedCardId", selectedCardId);
    }
  }, [selectedCardId]);

  // Form handlers
  const handleMasterFormChange = (e) => {
    const { name, value } = e.target;
    setMasterFormData({ ...masterFormData, [name]: value });
  };

  const handleSpendFormChange = (e) => {
    const { name, value } = e.target;
    setSpendFormData({ ...spendFormData, [name]: value });
  };

  const handleAddOrUpdateMasterData = (e) => {
    e.preventDefault();

    const cardData = {
      ...masterFormData,
      id: editingCardId || Date.now().toString(),
      totalLimit: parseFloat(masterFormData.totalLimit),
      annualCharges: parseFloat(masterFormData.annualCharges),
      quarterlyTarget: parseFloat(masterFormData.quarterlyTarget),
      halfYearlyTarget: parseFloat(masterFormData.halfYearlyTarget),
      annualFeeWaiverTarget: parseFloat(masterFormData.annualFeeWaiverTarget),
      lastUpdated: new Date().toISOString(),
    };

    if (editingCardId) {
      setMasterData((prev) =>
        prev.map((card) => (card.id === editingCardId ? cardData : card))
      );
      setEditingCardId(null);
    } else {
      setMasterData((prev) => [...prev, cardData]);
    }

    setMasterFormData({
      bank: "",
      cardName: "",
      last4Digits: "",
      statementDate: "",
      dueDate: "",
      totalLimit: "",
      annualCharges: "",
      quarterlyTarget: "",
      halfYearlyTarget: "",
      annualFeeWaiverTarget: "",
      cycleStartingMon: "Jan",
    });
    setView("master");
  };

  const handleAddOrUpdateSpend = (e) => {
    e.preventDefault();

    const selectedCard = masterData.find(
      (card) => card.id === spendFormData.cardId
    );
    if (!selectedCard) {
      alert("Please select a valid card.");
      return;
    }

    const spendData = {
      id: editingSpendId || Date.now().toString(),
      cardId: spendFormData.cardId,
      cardName: `${selectedCard.bank} - ${selectedCard.cardName} - ${selectedCard.last4Digits}`,
      amount: parseFloat(spendFormData.amount),
      date: spendFormData.date,
      remarks: spendFormData.remarks,
      createdAt: new Date().toISOString(),
    };

    if (editingSpendId) {
      setSpends((prev) =>
        prev.map((spend) => (spend.id === editingSpendId ? spendData : spend))
      );
      setEditingSpendId(null);
    } else {
      setSpends((prev) => [spendData, ...prev]);
    }

    setSpendFormData({
      cardId: "",
      amount: "",
      date: formatDateForInput(new Date()),
      remarks: "",
    });
    setView("spends");
  };

  const handleDeleteCard = (cardId) => {
    setModalContent({
      title: "Confirm Delete",
      message:
        "Are you sure you want to delete this card? All associated spends will also be deleted.",
      onConfirm: () => {
        setMasterData((prev) => prev.filter((card) => card.id !== cardId));
        setSpends((prev) => prev.filter((spend) => spend.cardId !== cardId));
        setShowModal(false);
        if (selectedCardId === cardId) {
          setSelectedCardId(masterData[0]?.id || "");
        }
      },
    });
    setShowModal(true);
  };

  const handleEditCard = (card) => {
    setMasterFormData({
      bank: card.bank,
      cardName: card.cardName,
      last4Digits: card.last4Digits,
      statementDate: card.statementDate,
      dueDate: card.dueDate,
      totalLimit: card.totalLimit,
      annualCharges: card.annualCharges,
      quarterlyTarget: card.quarterlyTarget,
      halfYearlyTarget: card.halfYearlyTarget,
      annualFeeWaiverTarget: card.annualFeeWaiverTarget,
      cycleStartingMon: card.cycleStartingMon,
    });
    setEditingCardId(card.id);
    setView("addMaster");
  };

  const handleDeleteSpend = (spendId) => {
    setModalContent({
      title: "Confirm Delete",
      message: "Are you sure you want to delete this spend?",
      onConfirm: () => {
        setSpends((prev) => prev.filter((spend) => spend.id !== spendId));
        setShowModal(false);
      },
    });
    setShowModal(true);
  };

  const handleEditSpend = (spend) => {
    setSpendFormData({
      cardId: spend.cardId,
      amount: spend.amount,
      date: spend.date,
      remarks: spend.remarks || "",
    });
    setEditingSpendId(spend.id);
    setView("addSpend");
  };

  const resetMasterForm = () => {
    setEditingCardId(null);
    setMasterFormData({
      bank: "",
      cardName: "",
      last4Digits: "",
      statementDate: "",
      dueDate: "",
      totalLimit: "",
      annualCharges: "",
      quarterlyTarget: "",
      halfYearlyTarget: "",
      annualFeeWaiverTarget: "",
      cycleStartingMon: "Jan",
    });
    setView("master");
  };

  const resetSpendForm = () => {
    setEditingSpendId(null);
    setSpendFormData({
      cardId: "",
      amount: "",
      date: formatDateForInput(new Date()),
      remarks: "",
    });
    setView("spends");
  };

  // View renderers
  const renderOverview = () => (
    <div className="space-y-6 p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        {masterData.length > 0 && (
          <div className="relative w-full sm:w-64">
            <select
              value={selectedCardId}
              onChange={(e) => setSelectedCardId(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm pr-8 w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="" disabled>
                Select a Card
              </option>
              {masterData.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.bank} - {card.cardName}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg
                className="fill-current h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {selectedCard ? (
        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-lg space-y-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
                <CreditCard size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedCard.bank}
                </h3>
                <p className="text-sm text-gray-600">
                  {selectedCard.cardName} ••••{selectedCard.last4Digits}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm font-semibold text-gray-700">
            <div className="flex flex-col">
              <span className="text-xs text-gray-500">Statement Date</span>
              <span className="text-base font-bold text-blue-600">
                Day {selectedCard.statementDate}
              </span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-xs text-gray-500">Due Date</span>
              <span className="text-base font-bold text-blue-600">
                Day {selectedCard.dueDate}
              </span>
            </div>
            <div className="col-span-2 flex flex-col">
              <span className="text-xs text-gray-500">Credit Limit</span>
              <span className="text-base font-bold text-blue-600">
                ₹{parseFloat(selectedCard.totalLimit).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <CardStatistics card={selectedCard} spends={spends} />
        </div>
      ) : (
        <div className="text-center text-gray-500 p-8 flex flex-col items-center justify-center min-h-[50vh]">
          <CreditCard size={64} className="mb-4 text-gray-400" />
          {masterData.length === 0 ? (
            <>
              <p className="mb-4 text-lg">You don't have any cards yet.</p>
              <button
                onClick={() => setView("addMaster")}
                className="inline-flex items-center gap-2 px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                <PlusCircle size={20} /> Add Your First Card
              </button>
            </>
          ) : (
            <p className="mb-4 text-lg">
              Please select a card to view your dashboard.
            </p>
          )}
        </div>
      )}
    </div>
  );

  const renderMaster = () => (
    <div className="space-y-4 p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Your Cards</h2>
        <button
          onClick={() => setView("addMaster")}
          className="flex items-center gap-2 py-2 px-4 rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <PlusCircle size={16} /> Add Card
        </button>
      </div>

      {masterData.length === 0 ? (
        <div className="text-center py-12">
          <CreditCard size={48} className="mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500">No cards added yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {masterData.map((card) => (
            <div
              key={card.id}
              className="bg-white p-4 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {card.bank}
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditCard(card)}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteCard(card.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{card.cardName}</p>
              <p className="text-sm text-gray-500 mb-1">
                •••• {card.last4Digits}
              </p>
              <p className="text-sm text-gray-500">
                Limit: ₹{parseFloat(card.totalLimit).toLocaleString("en-IN")}
              </p>
              <div className="mt-2 text-xs text-gray-400">
                Statement: Day {card.statementDate} | Due: Day {card.dueDate}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderAddMaster = () => (
    <div className="space-y-4 p-4">
      <button
        onClick={resetMasterForm}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
      >
        <ArrowLeft size={16} /> Back to Cards
      </button>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-2xl font-bold text-blue-600 mb-4 flex items-center gap-2">
          <PlusCircle size={24} />{" "}
          {editingCardId ? "Edit Card" : "Add New Card"}
        </h2>

        <form onSubmit={handleAddOrUpdateMasterData} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                name="bank"
                value={masterFormData.bank}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Card Name
              </label>
              <input
                type="text"
                name="cardName"
                value={masterFormData.cardName}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last 4 Digits
              </label>
              <input
                type="text"
                name="last4Digits"
                value={masterFormData.last4Digits}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                minLength="4"
                maxLength="4"
                pattern="\d{4}"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statement Date
              </label>
              <input
                type="number"
                name="statementDate"
                value={masterFormData.statementDate}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="1"
                max="31"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                type="number"
                name="dueDate"
                value={masterFormData.dueDate}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="1"
                max="31"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Credit Limit (₹)
              </label>
              <input
                type="number"
                name="totalLimit"
                value={masterFormData.totalLimit}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Annual Charges (₹)
              </label>
              <input
                type="number"
                name="annualCharges"
                value={masterFormData.annualCharges}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quarterly Target (₹)
              </label>
              <input
                type="number"
                name="quarterlyTarget"
                value={masterFormData.quarterlyTarget}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Half-Yearly Target (₹)
              </label>
              <input
                type="number"
                name="halfYearlyTarget"
                value={masterFormData.halfYearlyTarget}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Annual Waiver Target (₹)
              </label>
              <input
                type="number"
                name="annualFeeWaiverTarget"
                value={masterFormData.annualFeeWaiverTarget}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cycle Start Month
              </label>
              <select
                name="cycleStartingMon"
                value={masterFormData.cycleStartingMon}
                onChange={handleMasterFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {months.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            {editingCardId ? "Update Card" : "Save Card"}
          </button>
        </form>
      </div>
    </div>
  );

  const renderSpends = () => (
    <div className="space-y-4 p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Your Transactions</h2>
        <button
          onClick={() => setView("addSpend")}
          className="flex items-center gap-2 py-2 px-4 rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
        >
          <PlusCircle size={16} /> Add Transaction
        </button>
      </div>

      {spends.length === 0 ? (
        <div className="text-center py-12">
          <Receipt size={48} className="mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500">No transactions added yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {spends.map((spend) => (
            <div
              key={spend.id}
              className="bg-white p-4 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-lg font-semibold text-gray-900">
                      ₹
                      {parseFloat(spend.amount).toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {formatToDDMMYY(new Date(spend.date))}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    {spend.remarks || "No remarks"}
                  </p>
                  <p className="text-xs text-gray-400">{spend.cardName}</p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEditSpend(spend)}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteSpend(spend.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderAddSpend = () => (
    <div className="space-y-4 p-4">
      <button
        onClick={resetSpendForm}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
      >
        <ArrowLeft size={16} /> Back to Transactions
      </button>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-2xl font-bold text-green-600 mb-4 flex items-center gap-2">
          <PlusCircle size={24} />{" "}
          {editingSpendId ? "Edit Transaction" : "Add New Transaction"}
        </h2>

        <form onSubmit={handleAddOrUpdateSpend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Card
            </label>
            <select
              name="cardId"
              value={spendFormData.cardId}
              onChange={handleSpendFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select a Card</option>
              {masterData.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.bank} - {card.cardName} - ••••{card.last4Digits}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (₹)
            </label>
            <input
              type="number"
              name="amount"
              value={spendFormData.amount}
              onChange={handleSpendFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Remarks
            </label>
            <input
              type="text"
              name="remarks"
              value={spendFormData.remarks}
              onChange={handleSpendFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Groceries, Online Shopping, Dining"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              name="date"
              value={spendFormData.date}
              onChange={handleSpendFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
          >
            {editingSpendId ? "Update Transaction" : "Add Transaction"}
          </button>
        </form>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (view) {
      case "overview":
        return renderOverview();
      case "master":
        return renderMaster();
      case "addMaster":
        return renderAddMaster();
      case "spends":
        return renderSpends();
      case "addSpend":
        return renderAddSpend();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans antialiased flex flex-col">
      <div className="flex-grow pb-20">
        <header className="sticky top-0 z-10 bg-white shadow-sm border-b border-gray-200 p-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CreditCard className="text-blue-600" size={24} />
            Credit Card Fee Waiver Tracker
          </h1>
          {/* <div className="text-sm text-gray-500">
            {masterData.length} cards • {spends.length} transactions
          </div> */}
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-blue-500 to-blue-300 text-black border border-blue-400 shadow-sm animate-smoothPulse">
              💳 {masterData.length} Cards
            </span>
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-green-500 to-green-400 text-black border border-green-400 shadow-sm animate-smoothPulse">
              🧾 {spends.length} Transactions
            </span>
          </div>
        </header>

        {renderContent()}
      </div>

      {/* Bottom Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 z-20">
        <nav className="flex justify-around items-center h-16">
          <button
            className={`flex flex-col items-center justify-center p-2 text-sm font-medium transition-colors ${
              view === "overview"
                ? "text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setView("overview")}
          >
            <BarChart3 size={24} />
            <span className="mt-1">Overview</span>
          </button>

          <button
            className={`flex flex-col items-center justify-center p-2 text-sm font-medium transition-colors ${
              ["master", "addMaster"].includes(view)
                ? "text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setView("master")}
          >
            <CreditCard size={24} />
            <span className="mt-1">Cards</span>
          </button>

          <button
            className={`flex flex-col items-center justify-center p-2 text-sm font-medium transition-colors ${
              ["spends", "addSpend"].includes(view)
                ? "text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setView("spends")}
          >
            <Receipt size={24} />
            <span className="mt-1">Transactions</span>
          </button>
        </nav>
      </footer>

      <Modal
        show={showModal}
        title={modalContent.title}
        message={modalContent.message}
        onConfirm={modalContent.onConfirm}
        onCancel={() => setShowModal(false)}
      />
    </div>
  );
};

export default App;
