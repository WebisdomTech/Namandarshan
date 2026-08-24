const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../src/pages/Prasadam/PrasadamDetails.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add imports
content = content.replace(
  'import { useFormAbandonmentTracker } from "@/hooks/useFormAbandonmentTracker";',
  'import { useFormAbandonmentTracker } from "@/hooks/useFormAbandonmentTracker";\nimport { indianStates } from "@/utils/indianStates";'
);

// 2. Add state variables
content = content.replace(
  'const [loginPopUp, setLoginPopUp] = useState(false);',
  `const [loginPopUp, setLoginPopUp] = useState(false);
  const [sameAsMobile, setSameAsMobile] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [pincodeError, setPincodeError] = useState("");
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [stateSearchQuery, setStateSearchQuery] = useState("");
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);`
);

// 3. Add useEffects for sync and pincode lookup
const useEffects = `
  useEffect(() => {
    if (sameAsMobile) {
      setFormData((prev) => ({ ...prev, whatsapp: prev.mobile }));
    }
  }, [formData.mobile, sameAsMobile]);

  useEffect(() => {
    const fetchPincodeDetails = async () => {
      if (formData.pincode.length === 6) {
        setIsFetchingLocation(true);
        setPincodeError("");
        try {
          const res = await fetch(\`https://api.postalpincode.in/pincode/\${formData.pincode}\`);
          const data = await res.json();
          if (data && data[0] && data[0].Status === "Success") {
            const postOffices = data[0].PostOffice;
            const state = postOffices[0].State;
            
            if (formData.state && formData.state !== state) {
              setPincodeError(\`This pincode does not belong to \${formData.state}. Please check your pincode or state.\`);
              setCitySuggestions([]);
            } else {
              const cities = Array.from(new Set(postOffices.map((po: any) => po.Block || po.District || po.Name)));
              setCitySuggestions(cities as string[]);
              setFormData((prev) => ({ ...prev, state: state, city: cities.length === 1 ? (cities[0] as string) : prev.city }));
              if (cities.length > 1 && !formData.city) {
                setIsCityDropdownOpen(true);
              }
            }
          } else {
            setPincodeError("We couldn't find a location for this pincode. Please check and try again.");
            setCitySuggestions([]);
          }
        } catch (error) {
          setPincodeError("Unable to fetch location details. Please enter your city manually.");
          setCitySuggestions([]);
        } finally {
          setIsFetchingLocation(false);
        }
      } else if (formData.pincode.length > 0 && formData.pincode.length < 6) {
        setPincodeError("Please enter a valid 6-digit pincode.");
      } else {
        setPincodeError("");
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchPincodeDetails();
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [formData.pincode, formData.state]);
`;

content = content.replace(
  'useEffect(() => {',
  useEffects + '\n  useEffect(() => {'
);


// 4. Update WhatsApp JSX
const oldWhatsappJSX = `<div className="space-y-2">
                      <Label
                        htmlFor="whatsapp"
                        className="text-stone-600 uppercase text-xs font-bold tracking-wider"
                      >
                        WhatsApp Number *
                      </Label>
                      <Input
                        id="whatsapp"
                        type="tel"
                        required
                        className="h-12 rounded-xl bg-stone-50 border-stone-200"
                        placeholder="For updates & photos"
                        value={formData.whatsapp}
                        onChange={handleInputChange}
                      />
                    </div>`;

const newWhatsappJSX = `<div className="space-y-2">
                      <Label
                        htmlFor="whatsapp"
                        className="text-stone-600 uppercase text-xs font-bold tracking-wider"
                      >
                        WhatsApp Number *
                      </Label>
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          id="sameAsMobile"
                          checked={sameAsMobile}
                          onChange={(e) => {
                            setSameAsMobile(e.target.checked);
                            if (e.target.checked) {
                              setFormData((prev) => ({ ...prev, whatsapp: prev.mobile }));
                            }
                          }}
                          className="w-4 h-4 text-orange-600 border-stone-300 rounded focus:ring-orange-500"
                        />
                        <label htmlFor="sameAsMobile" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-stone-700">
                          WhatsApp number is same as mobile number
                        </label>
                      </div>
                      <Input
                        id="whatsapp"
                        type="tel"
                        required
                        disabled={sameAsMobile}
                        className={\`h-12 rounded-xl bg-stone-50 border-stone-200 \${sameAsMobile ? "opacity-60 cursor-not-allowed" : ""}\`}
                        placeholder="For updates & photos"
                        value={formData.whatsapp}
                        onChange={handleInputChange}
                      />
                    </div>`;

content = content.replace(oldWhatsappJSX, newWhatsappJSX);

// 5. Update Pincode, City, State JSX
// I'll replace the block from <div className="grid grid-cols-2 gap-4"> down to </div> before delivery address.
const oldGridBlockStart = `<div className="grid grid-cols-2 gap-4">`;
const oldGridBlockRegex = /<div className="grid grid-cols-2 gap-4">[\s\S]*?onChange=\{handleInputChange\}\s*\/>\s*<\/div>\s*<\/div>/;

const newGridBlock = `<div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                         <Label
                          htmlFor="pincode"
                          className="text-stone-600 uppercase text-xs font-bold tracking-wider"
    >
      Pincode *
    </Label>
    <Input
      id="pincode"
      type="text"
      inputMode="numeric"
      pattern="[0-9]{6}"
      maxLength={6}
      required
      className="h-12 rounded-xl bg-stone-50 border-stone-200"
      placeholder="e.g. 110001"
      value={formData.pincode}
      onChange={handleInputChange}
    />
    {isFetchingLocation && <p className="text-xs text-orange-600 mt-1">Fetching location...</p>}
    {pincodeError && <p className="text-xs text-red-500 mt-1">{pincodeError}</p>}
  </div>

  <div className="space-y-2 relative">
    <Label
      htmlFor="city"
      className="text-stone-600 uppercase text-xs font-bold tracking-wider"
    >
      City *
    </Label>
    <Input
      id="city"
      type="text"
      required
      className="h-12 rounded-xl bg-stone-50 border-stone-200"
      placeholder="e.g. New Delhi"
      value={formData.city}
      onChange={handleInputChange}
      onFocus={() => { if (citySuggestions.length > 0) setIsCityDropdownOpen(true); }}
      onBlur={() => setTimeout(() => setIsCityDropdownOpen(false), 200)}
    />
    {isCityDropdownOpen && citySuggestions.length > 0 && (
      <ul className="absolute z-10 w-full bg-white border border-stone-200 rounded-lg shadow-lg mt-1 max-h-60 overflow-auto">
        {citySuggestions.map((city, idx) => (
          <li
            key={idx}
            className="px-4 py-2 hover:bg-orange-50 cursor-pointer text-stone-700 text-sm"
            onClick={() => {
              setFormData((prev) => ({ ...prev, city: city }));
              setIsCityDropdownOpen(false);
            }}
          >
            {city}
          </li>
        ))}
      </ul>
    )}
  </div>
          
</div>
<div className="space-y-2 relative">
            <Label
             htmlFor="state"
            className="text-stone-600 uppercase text-xs font-bold tracking-wider"
            >
              State *
            </Label>
            <div className="relative">
              <Input
                id="state"
                type="text"
                required
                autoComplete="off"
                className="h-12 rounded-xl bg-stone-50 border-stone-200 pr-10"
                placeholder="Select State"
                value={isStateDropdownOpen ? stateSearchQuery : formData.state}
                onChange={(e) => {
                  setStateSearchQuery(e.target.value);
                  setIsStateDropdownOpen(true);
                }}
                onFocus={() => {
                  setStateSearchQuery("");
                  setIsStateDropdownOpen(true);
                }}
                onBlur={() => setTimeout(() => setIsStateDropdownOpen(false), 200)}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <ChevronRight className={\`w-4 h-4 text-stone-400 transition-transform \${isStateDropdownOpen ? "rotate-90" : ""}\`} />
              </div>
            </div>
            
            {isStateDropdownOpen && (
              <ul className="absolute z-20 w-full bg-white border border-stone-200 rounded-lg shadow-lg mt-1 max-h-60 overflow-auto">
                {indianStates
                  .filter(state => state.toLowerCase().includes(stateSearchQuery.toLowerCase()))
                  .map((state, idx) => (
                    <li
                      key={idx}
                      className="px-4 py-2 hover:bg-orange-50 cursor-pointer text-stone-700 text-sm"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, state: state }));
                        setIsStateDropdownOpen(false);
                      }}
                    >
                      {state}
                    </li>
                  ))}
                  {indianStates.filter(state => state.toLowerCase().includes(stateSearchQuery.toLowerCase())).length === 0 && (
                    <li className="px-4 py-2 text-stone-500 text-sm text-center">No matching states found</li>
                  )}
              </ul>
            )}
         </div>`;

content = content.replace(oldGridBlockRegex, newGridBlock);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Updated PrasadamDetails.tsx successfully.");
