import React from 'react';
import MetroMap from '@/components/MetroMap';
import RoutePlanner from '@/components/RoutePlanner';
import MetroCard from '@/components/MetroCard';
import QRTicket from '@/components/QRTicket';
import ThemeToggle from '@/components/ThemeToggle';
import AuthBar from '@/components/AuthBar';
import PWAInstallButton from '@/components/PWAInstallButton';
import OfflineIndicator from '@/components/OfflineIndicator';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 transition-colors duration-300">
      <AuthBar />
      <ThemeToggle />
      <OfflineIndicator />
      
      {/* Header */}
      <div className="container mx-auto px-4 pt-8 pb-6">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl px-6 py-3 border border-gray-200 dark:border-gray-700">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              HM
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Hyderabad Metro
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Your complete metro companion - track trains, plan routes, manage cards, and travel seamlessly
          </p>
          <div className="flex justify-center">
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
          <div className="space-y-6">
            <MetroMap />
            <MetroCard />
          </div>
          <div className="space-y-6">
            <RoutePlanner />
            <QRTicket />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-12 max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Active Lines', value: '3', color: 'blue' },
              { label: 'Total Stations', value: '64', color: 'green' },
              { label: 'Daily Riders', value: '400K+', color: 'purple' },
              { label: 'Network Length', value: '69 km', color: 'orange' }
            ].map((stat, index) => (
              <div key={index} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
                <div className={`text-2xl font-bold text-${stat.color}-600 dark:text-${stat.color}-400`}>
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>© 2024 Hyderabad Metro Navigator. Made with ❤️ for commuters.</p>
            <p className="mt-1">Safe travels, stay connected!</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
