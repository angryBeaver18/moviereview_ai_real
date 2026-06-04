import React from 'react';
import './SearchSettings.css';

const SearchSettings = ({ onSettingsChange }) => {
  return (
    <div className="search-settings">
      <h3>Настройки поиска</h3>
      <div className="settings-group">
        <label>
          <input
            type="checkbox"
            onChange={(e) => onSettingsChange('includeAdult', e.target.checked)}
          />
          Включая фильмы 18+
        </label>
      </div>
      <div className="settings-group">
        <label>
          Год выпуска:
          <select onChange={(e) => onSettingsChange('year', e.target.value)}>
            <option value="">Любой год</option>
            {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
};

export default SearchSettings; 