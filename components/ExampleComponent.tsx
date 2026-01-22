import React from 'react';

/**
 * Example Component
 * This is a new file that can be used in the dev server
 */
export const ExampleComponent: React.FC = () => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Example Component
      </h2>
      <p className="text-gray-600">
        This is a new component file that has been created and is ready to use
        in your application.
      </p>
      <div className="mt-4 p-4 bg-blue-50 rounded">
        <p className="text-sm text-blue-800">
          ✓ File created successfully<br />
          ✓ Ready to import and use<br />
          ✓ Dev server will auto-reload
        </p>
      </div>
    </div>
  );
};

export default ExampleComponent;
