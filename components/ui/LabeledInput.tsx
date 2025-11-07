
import React from 'react';
import Input from './Input';

interface LabeledInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

const LabeledInput: React.FC<LabeledInputProps> = ({ label, id, ...props }) => {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
            <Input id={id} className="mt-1" {...props} />
        </div>
    )
}

LabeledInput.displayName = "LabeledInput";

export default LabeledInput;
