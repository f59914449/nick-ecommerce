import React, { useState, useEffect } from 'react';
import { Service } from '../types';
import { MockApi } from '../services/mockApi';
import { Calendar, Clock, CheckCircle, ChevronRight, User, ChevronLeft, TrendingUp } from 'lucide-react';

const steps = ['ជ្រើសរើសសេវាកម្ម', 'ជ្រើសរើសម៉ោង', 'ព័ត៌មានអ្នក', 'បញ្ជាក់ការកក់'];

const Booking: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [popularServices, setPopularServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [customerDetails, setCustomerDetails] = useState({ name: '', email: '', phone: '', notes: '' });
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [allServices, popular] = await Promise.all([
          MockApi.getServices(),
          MockApi.getPopularServices()
        ]);
        setServices(allServices);
        setPopularServices(popular);
      } catch (e) {
        console.error("Error loading services", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (selectedDate && selectedService) {
      const loadSlots = async () => {
        setLoading(true);
        const slots = await MockApi.getAvailableSlots(selectedDate, selectedService.durationMinutes);
        setAvailableSlots(slots);
        setLoading(false);
      };
      loadSlots();
    }
  }, [selectedDate, selectedService]);

  const handleBookingSubmit = async () => {
    if (!selectedService || !selectedDate || !selectedTime) return;
    
    setLoading(true);
    try {
      await MockApi.createBooking({
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        customerName: customerDetails.name,
        customerEmail: customerDetails.email,
        customerPhone: customerDetails.phone,
        date: selectedDate,
        time: selectedTime,
        notes: customerDetails.notes
      });
      setBookingSuccess(true);
    } catch (error) {
      alert("Failed to book: " + error);
    } finally {
      setLoading(false);
    }
  };

  const isNextDisabled = () => {
    if (currentStep === 0) return !selectedService;
    if (currentStep === 1) return !selectedDate || !selectedTime;
    if (currentStep === 2) return !customerDetails.name || !customerDetails.phone;
    return false;
  };

  if (bookingSuccess) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <CheckCircle className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold mb-4 text-stone-800">ការកក់ជោគជ័យ!</h2>
        <p className="text-stone-600 mb-8 leading-relaxed">
          សូមអរគុណ {customerDetails.name}! <br/>
          ការណាត់ជួបរបស់អ្នកសម្រាប់ <strong>{selectedService?.name}</strong> នៅថ្ងៃទី <strong>{selectedDate}</strong> វេលាម៉ោង <strong>{selectedTime}</strong> ត្រូវបានកត់ត្រា។
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-8 py-3 bg-amber-600 text-white rounded-full hover:bg-amber-700 font-bold shadow-lg shadow-amber-200"
        >
          កក់ម្ដងទៀត
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8 text-stone-800 text-center md:text-left">កក់ការណាត់ជួប</h1>
      
      {/* Progress */}
      <div className="flex justify-between mb-12 relative px-2">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-stone-200 -z-10 transform -translate-y-1/2"></div>
        {steps.map((step, idx) => (
          <div key={idx} className="flex flex-col items-center bg-orange-50 px-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mb-2 transition-all shadow-sm ${
              idx <= currentStep ? 'bg-amber-600 text-white ring-4 ring-amber-100' : 'bg-stone-300 text-stone-500'
            }`}>
              {idx + 1}
            </div>
            <span className={`text-xs font-bold ${idx <= currentStep ? 'text-amber-700' : 'text-stone-400'}`}>
              {step}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-lg border border-stone-100 p-6 md:p-10 min-h-[450px]">
        {loading && <div className="text-center py-20 text-stone-500 animate-pulse">កំពុងដំណើរការ...</div>}

        {!loading && currentStep === 0 && (
          <div className="space-y-8">
            {/* Popular Services Section */}
            {popularServices.length > 0 && (
              <div>
                <h3 className="font-bold text-lg mb-4 text-amber-700 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" /> សេវាកម្មពេញនិយម (Popular)
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {popularServices.map(service => (
                    <div 
                      key={`pop-${service.id}`}
                      onClick={() => setSelectedService(service)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all relative overflow-hidden group ${
                        selectedService?.id === service.id 
                          ? 'border-amber-500 bg-amber-50 shadow-md' 
                          : 'border-amber-100 bg-amber-50/30 hover:border-amber-300 hover:shadow-sm'
                      }`}
                    >
                      <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-bl-lg font-bold">HOT</div>
                      <h3 className="font-bold text-stone-800 text-sm mb-1">{service.name}</h3>
                      <p className="text-xs text-stone-500 line-clamp-2 mb-2">{service.description}</p>
                      <div className="flex justify-between items-center mt-auto">
                        <span className="font-bold text-amber-700">${service.price}</span>
                        <div className="flex items-center text-[10px] text-stone-400">
                          <Clock className="w-3 h-3 mr-1" /> {service.durationMinutes}m
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Services Section */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-stone-700">សេវាកម្មទាំងអស់ (All Services)</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {services.map(service => (
                  <div 
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedService?.id === service.id 
                        ? 'border-amber-500 bg-amber-50 shadow-md' 
                        : 'border-stone-100 hover:border-amber-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-lg text-stone-800">{service.name}</h3>
                      <span className="font-bold text-amber-700 text-lg">${service.price}</span>
                    </div>
                    <p className="text-sm text-stone-500 mb-3 leading-relaxed">{service.description}</p>
                    <div className="flex items-center text-xs text-stone-400 font-medium">
                      <Clock className="w-4 h-4 mr-1 text-amber-500" /> {service.durationMinutes} នាទី
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && currentStep === 1 && (
          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-3">ជ្រើសរើសកាលបរិច្ឆេទ</label>
              <input 
                type="date" 
                className="w-full p-4 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-stone-700 bg-stone-50"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTime('');
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-3">ជ្រើសរើសម៉ោង</label>
              {!selectedDate ? (
                 <div className="text-stone-400 text-sm p-8 border-2 border-dashed border-stone-200 rounded-xl text-center bg-stone-50">សូមជ្រើសរើសកាលបរិច្ឆេទជាមុនសិន</div>
              ) : availableSlots.length === 0 ? (
                 <div className="text-red-500 text-sm p-4 bg-red-50 rounded-xl border border-red-100">មិនមានម៉ោងទំនេរសម្រាប់ថ្ងៃនេះទេ។</div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {availableSlots.map(slot => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={`py-3 px-2 text-sm font-medium rounded-lg transition-all ${
                        selectedTime === slot
                          ? 'bg-amber-600 text-white shadow-md transform scale-105'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {!loading && currentStep === 2 && (
          <div className="space-y-6 max-w-lg mx-auto">
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">ឈ្មោះពេញ</label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-stone-400" />
                <input 
                  type="text"
                  placeholder="ឈ្មោះរបស់អ្នក"
                  className="w-full pl-12 p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-stone-50"
                  value={customerDetails.name}
                  onChange={e => setCustomerDetails({...customerDetails, name: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">លេខទូរស័ព្ទ</label>
              <input 
                type="tel"
                placeholder="012 345 678"
                className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-stone-50"
                value={customerDetails.phone}
                onChange={e => setCustomerDetails({...customerDetails, phone: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">អ៊ីមែល (មិនចាំបាច់)</label>
              <input 
                type="email"
                placeholder="example@email.com"
                className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-stone-50"
                value={customerDetails.email}
                onChange={e => setCustomerDetails({...customerDetails, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">សម្គាល់ (Optional)</label>
              <textarea 
                className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-stone-50"
                rows={3}
                value={customerDetails.notes}
                onChange={e => setCustomerDetails({...customerDetails, notes: e.target.value})}
              />
            </div>
          </div>
        )}

        {!loading && currentStep === 3 && (
          <div className="max-w-lg mx-auto bg-stone-50 p-8 rounded-2xl border border-stone-200">
            <h3 className="font-bold text-xl mb-6 text-stone-800 border-b border-stone-200 pb-4">សង្ខេបការកក់</h3>
            <div className="space-y-4 text-sm text-stone-600">
              <div className="flex justify-between items-center">
                <span>សេវាកម្ម</span>
                <span className="font-bold text-stone-900 text-base">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>កាលបរិច្ឆេទ & ម៉ោង</span>
                <span className="font-bold text-stone-900">{selectedDate} - {selectedTime}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>រយៈពេល</span>
                <span className="font-bold text-stone-900">{selectedService?.durationMinutes} នាទី</span>
              </div>
              <div className="flex justify-between items-center border-t border-dashed border-stone-300 pt-4 mt-4">
                <span className="text-base">តម្លៃសរុប</span>
                <span className="font-bold text-amber-700 text-2xl">${selectedService?.price}</span>
              </div>
            </div>
            <div className="mt-8 bg-amber-50 p-4 rounded-lg border border-amber-100">
              <p className="text-xs text-amber-800 text-center">
                សូមមកដល់មុនម៉ោង ១០នាទី។ ការទូទាត់ប្រាក់នឹងធ្វើឡើងនៅហាងផ្ទាល់។
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-10 flex justify-between pt-8 border-t border-stone-100">
          <button
            disabled={currentStep === 0}
            onClick={() => setCurrentStep(prev => prev - 1)}
            className={`px-6 py-3 rounded-xl font-bold flex items-center transition-colors ${
              currentStep === 0 
                ? 'text-stone-300 cursor-not-allowed' 
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <ChevronLeft className="w-5 h-5 mr-1" /> ត្រឡប់
          </button>
          
          {currentStep < 3 ? (
            <button
              disabled={isNextDisabled()}
              onClick={() => setCurrentStep(prev => prev + 1)}
              className={`px-8 py-3 rounded-xl font-bold flex items-center shadow-lg transition-all ${
                isNextDisabled()
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                  : 'bg-amber-600 text-white hover:bg-amber-700 shadow-amber-200'
              }`}
            >
              បន្ទាប់ <ChevronRight className="w-5 h-5 ml-1" />
            </button>
          ) : (
            <button
              onClick={handleBookingSubmit}
              disabled={loading}
              className="px-10 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-200 transition-all transform hover:scale-105"
            >
              {loading ? 'កំពុងដំណើរការ...' : 'បញ្ជាក់ការកក់'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;