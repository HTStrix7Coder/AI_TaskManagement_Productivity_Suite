import React, { useState } from 'react';

function ContactForm() {
  // State to store form inputs
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData, // keep existing values
      [e.target.name]: e.target.value, // update the changed field
    });
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault(); // prevents page refresh
    console.log('Form submitted:', formData);

    // Optional: reset the form
    setFormData({ name: '', email: '' });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Name: </label>
        <input 
          type="text" 
          name="name" 
          value={formData.name}
          onChange={handleChange} 
        />
      </div>
      <div>
        <label>Email: </label>
        <input 
          type="email" 
          name="email" 
          value={formData.email}
          onChange={handleChange} 
        />
      </div>
      <div>
        <label>Contact:</label>
        <input 
          type="text" 
          name="Contact" 
          value={formData.Contact}
          onChange={handleChange} 
        />
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}

export default ContactForm;
