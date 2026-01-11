import { useState } from 'react';
import './CampaignForm.css';

export function CampaignForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    productDescription: '',
    brandWebsite: '',
    budget: '',
    goal: 'awareness',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    const newErrors = {};
    if (!formData.productDescription.trim()) {
      newErrors.productDescription = 'Product description is required';
    }
    if (!formData.budget || formData.budget <= 0) {
      newErrors.budget = 'Budget must be greater than 0';
    }
    if (!formData.goal) {
      newErrors.goal = 'Goal is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit({
      ...formData,
      budget: Number(formData.budget),
    });
  };

  return (
    <form className="campaign-form" onSubmit={handleSubmit}>
      <h2>Create New Campaign</h2>
      
      <div className="form-group">
        <label htmlFor="productDescription">
          Product Description <span className="required">*</span>
        </label>
        <textarea
          id="productDescription"
          name="productDescription"
          value={formData.productDescription}
          onChange={handleChange}
          placeholder="Describe your product or service. Be as detailed as possible for better results..."
          rows="4"
          className={errors.productDescription ? 'error' : ''}
          disabled={isLoading}
        />
        {errors.productDescription && (
          <span className="error-message">{errors.productDescription}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="brandWebsite">Brand Website (Optional)</label>
        <input
          type="url"
          id="brandWebsite"
          name="brandWebsite"
          value={formData.brandWebsite}
          onChange={handleChange}
          placeholder="https://yourbrand.com"
          className={errors.brandWebsite ? 'error' : ''}
          disabled={isLoading}
        />
        {errors.brandWebsite && (
          <span className="error-message">{errors.brandWebsite}</span>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="budget">
            Budget ($) <span className="required">*</span>
          </label>
          <input
            type="number"
            id="budget"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            placeholder="2000"
            min="1"
            step="1"
            className={errors.budget ? 'error' : ''}
            disabled={isLoading}
          />
          {errors.budget && (
            <span className="error-message">{errors.budget}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="goal">
            Campaign Goal <span className="required">*</span>
          </label>
          <select
            id="goal"
            name="goal"
            value={formData.goal}
            onChange={handleChange}
            className={errors.goal ? 'error' : ''}
            disabled={isLoading}
          >
            <option value="awareness">Awareness</option>
            <option value="CTR">Click-Through Rate (CTR)</option>
            <option value="conversions">Conversions</option>
          </select>
          {errors.goal && (
            <span className="error-message">{errors.goal}</span>
          )}
        </div>
      </div>

      <button 
        type="submit" 
        className="submit-button"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Creating Campaign...
          </>
        ) : (
          '🚀 Create Campaign'
        )}
      </button>

      <div className="form-help">
        <p><strong>Goal Options:</strong></p>
        <ul>
          <li><strong>Awareness:</strong> Reach as many people as possible</li>
          <li><strong>CTR:</strong> Maximize clicks and engagement</li>
          <li><strong>Conversions:</strong> Drive purchases and sign-ups</li>
        </ul>
      </div>
    </form>
  );
}
