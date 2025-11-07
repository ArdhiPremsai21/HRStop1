import React, { useState } from 'react';
import { PersonalDetails } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { ICONS } from '../../constants';

interface DetailsViewProps {
  initialDetails: PersonalDetails;
}

const DetailsView: React.FC<DetailsViewProps> = ({ initialDetails }) => {
  const [details, setDetails] = useState(initialDetails);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    // Check if the input is a checkbox
    const isCheckbox = type === 'checkbox';
    // @ts-ignore
    const checkboxValue = isCheckbox ? e.target.checked : value;
    
    const finalValue = type === 'number' ? parseInt(value, 10) || 0 : checkboxValue;

    setDetails(prev => ({ ...prev, [name]: finalValue }));
  };
  
  const handleUpdate = () => {
    // API call to PUT /api/employee/{id}/details would go here
    console.log("Updating details:", details);
    alert("Details updated successfully! (Simulated)");
  };

  const handleReset = () => {
    setDetails(initialDetails);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Personal Details" />
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Select label="Title" id="title" name="title" value={details.title} onChange={handleChange}>
            <option>Mr</option>
            <option>Mrs</option>
            <option>Ms</option>
          </Select>
          <LabeledInput label="First Name" name="firstName" value={details.firstName} onChange={handleChange} />
          <LabeledInput label="Middle Name" name="middleName" value={details.middleName} onChange={handleChange} />
          <LabeledInput label="Last Name" name="lastName" value={details.lastName} onChange={handleChange} />
          <LabeledInput label="Date of Birth" name="dob" type="date" value={details.dob} onChange={handleChange} />
          <LabeledInput label="Place of Birth" name="pob" value={details.pob} onChange={handleChange} />
          <Select label="Gender" id="gender" name="gender" value={details.gender} onChange={handleChange}>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </Select>
          <LabeledInput label="Blood Group" name="bloodGroup" value={details.bloodGroup} onChange={handleChange} />
          <LabeledInput label="Domicile" name="domicile" value={details.domicile} onChange={handleChange} />
          <LabeledInput label="Citizenship" name="citizenship" value={details.citizenship} onChange={handleChange} />
          <LabeledInput label="Religion" name="religion" value={details.religion} onChange={handleChange} />
           <Select label="Marital Status" id="maritalStatus" name="maritalStatus" value={details.maritalStatus} onChange={handleChange}>
            <option>Single</option>
            <option>Married</option>
            <option>Divorced</option>
          </Select>
          <LabeledInput label="Marriage Date" name="marriageDate" type="date" value={details.marriageDate || ''} onChange={handleChange} />
          <LabeledInput label="Driving Licence" name="drivingLicence" value={details.drivingLicence} onChange={handleChange} />
          <LabeledInput label="Passport Number" name="passportNumber" value={details.passportNumber} onChange={handleChange} />
          <LabeledInput label="Aadhaar Number" name="aadhaarNumber" value={details.aadhaarNumber} onChange={handleChange} />
          <LabeledInput label="PAN" name="pan" value={details.pan} onChange={handleChange} />
          <LabeledInput label="UAN" name="uan" value={details.uan} onChange={handleChange} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Contact Details" />
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LabeledInput label="Mobile" name="mobile" value={details.mobile} onChange={handleChange} />
          <LabeledInput label="Work Phone" name="workPhone" value={details.workPhone} onChange={handleChange} />
          <LabeledInput label="Personal Email" name="personalEmail" type="email" value={details.personalEmail} onChange={handleChange} />
          <LabeledInput label="LinkedIn" name="linkedIn" value={details.linkedIn} onChange={handleChange} />
          <LabeledInput label="Slack User" name="slackUser" value={details.slackUser} onChange={handleChange} />
          <LabeledInput label="Skype" name="skype" value={details.skype} onChange={handleChange} />
          <div className="md:col-span-3">
             <label htmlFor="permanentAddress" className="block text-sm font-medium text-gray-700">Permanent Address</label>
            <textarea id="permanentAddress" name="permanentAddress" value={details.permanentAddress} onChange={handleChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
          </div>
           <div className="md:col-span-3">
             <label htmlFor="presentAddress" className="block text-sm font-medium text-gray-700">Present Address</label>
            <textarea id="presentAddress" name="presentAddress" value={details.presentAddress} onChange={handleChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
          </div>
        </div>
      </div>

       <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Other Details" />
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="md:col-span-3">
                <label htmlFor="skills" className="block text-sm font-medium text-gray-700">Skills</label>
                <textarea id="skills" name="skills" value={details.skills} onChange={handleChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder="e.g., React, Node.js, Project Management"></textarea>
            </div>
            <LabeledInput label="Previous Experience (Years)" name="previousExperienceYears" type="number" value={details.previousExperienceYears} onChange={handleChange} />
            <LabeledInput label="Previous Experience (Months)" name="previousExperienceMonths" type="number" value={details.previousExperienceMonths} onChange={handleChange} />
        </div>
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button variant="primary" onClick={handleUpdate}>
          {ICONS.edit}
          <span className="ml-2">Update</span>
        </Button>
        <Button variant="secondary" onClick={handleReset}>
          {ICONS.refresh}
          <span className="ml-2">Reset</span>
        </Button>
      </div>
    </div>
  );
};

export default DetailsView;