import React from 'react';
import { StatCard } from './StatCard';
import { TrendingUp, Package, Users, AlertCircle } from 'lucide-react';

export const StatCardDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            StatCard - Démonstration
          </h1>
          <p className="text-gray-600">
            Cartes de statistiques avec formatage de devise complet
          </p>
        </div>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Grille 2 colonnes
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={TrendingUp}
              iconVariant="blue"
              label="Aujourd'hui"
              amount={2640000}
              description="Ventes du jour"
              trend={{ value: 15, direction: 'up' }}
            />

            <StatCard
              icon={TrendingUp}
              iconVariant="green"
              label="7 jours"
              amount={18750000}
              description="Ventes hebdo"
              trend={{ value: 8, direction: 'up' }}
            />

            <StatCard
              icon={TrendingUp}
              iconVariant="violet"
              label="30 jours"
              amount={75480000}
              description="Ventes mensuelle"
              trend={{ value: 3, direction: 'down' }}
            />

            <StatCard
              icon={AlertCircle}
              iconVariant="orange"
              label="Stock"
              amount={12}
              currency="produits"
              description="Alertes stock"
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Grille 3 colonnes
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              icon={Package}
              iconVariant="blue"
              label="Total"
              amount={456}
              currency="unités"
              description="Produits"
            />

            <StatCard
              icon={Users}
              iconVariant="green"
              label="Total"
              amount={1234}
              currency="clients"
              description="Clients actifs"
            />

            <StatCard
              icon={TrendingUp}
              iconVariant="violet"
              label="Récents"
              amount={89}
              currency="actions"
              description="Activités"
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Montants très longs (test formatage)
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={TrendingUp}
              iconVariant="blue"
              label="Très grand montant"
              amount={999999999}
              description="Test formatage complet"
              trend={{ value: 100, direction: 'up' }}
            />

            <StatCard
              icon={TrendingUp}
              iconVariant="green"
              label="Petit montant"
              amount={5000}
              description="Test petit nombre"
              trend={{ value: 50, direction: 'down' }}
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Sans indicateur de tendance
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={Package}
              iconVariant="orange"
              label="Stock disponible"
              amount={8765}
              currency="unités"
              description="Total en stock"
            />

            <StatCard
              icon={Users}
              iconVariant="violet"
              label="Nouveaux"
              amount={42}
              currency="clients"
              description="Ce mois-ci"
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Cards cliquables
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={TrendingUp}
              iconVariant="blue"
              label="Cliquable"
              amount={1500000}
              description="Cliquez pour détails"
              onClick={() => alert('Card cliquée! Montant: 1 500 000 GNF')}
            />

            <StatCard
              icon={Package}
              iconVariant="green"
              label="Interactif"
              amount={250}
              currency="produits"
              description="Voir la liste"
              onClick={() => alert('Afficher les 250 produits')}
            />
          </div>
        </section>
      </div>
    </div>
  );
};
