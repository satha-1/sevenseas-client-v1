import React from 'react'
import { Input } from './ui/input'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { MdArrowDropDown } from "react-icons/md";

interface DropdownOption {
  value: string;
  label: string;
}

interface PaginationDropdownComponentProps {
  label: string;
  options: DropdownOption[];
  selectedOption: string;
  onSelect: (value: string) => void;
  placeholder?: string;
}

const PaginantionDropdownComponent: React.FC<PaginationDropdownComponentProps> = ({ label, options, selectedOption, onSelect, placeholder }) => {
  // Find the display label for the selected value
  const selectedLabel = options.find(option => option.value === selectedOption)?.label || selectedOption;

  return (
    <div>
      <div className='flex flex-col w-full'>
        <div className='pl-2 text-left'>{label}</div>
        <div className='w-full'>
          <DropdownMenu>
            <DropdownMenuTrigger className="w-[70px] focus:outline-none ">
              <div className="relative w-full">
                <Input 
                  placeholder={placeholder || `Select ${label}`} 
                  value={selectedLabel} 
                  readOnly 
                  className="w-full cursor-pointer border border-border  pr-8"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500">
                  <MdArrowDropDown />
                </span>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent >
            
              {options.map(option => (
                <DropdownMenuItem 
                  key={option.value} 
                  onSelect={() => onSelect(option.value)} 
                  className="cursor-pointer "
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}

export default PaginantionDropdownComponent