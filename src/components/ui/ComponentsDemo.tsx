import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { IconContainer } from './IconContainer';
import { TrendingUp, Package, Users, AlertCircle } from 'lucide-react';

export const ComponentsDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Composants UI - Démo
        </h1>
        <p className="text-gray-600">
          Tous les composants de base réutilisables
        </p>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Card</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <h3 className="text-lg font-semibold mb-2">Card Simple</h3>
            <p className="text-gray-600">
              Une card avec un contenu de base
            </p>
          </Card>

          <Card onClick={() => alert('Card cliquée!')}>
            <h3 className="text-lg font-semibold mb-2">Card Cliquable</h3>
            <p className="text-gray-600">
              Cliquez-moi pour voir l'effet hover
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-3 mb-3">
              <IconContainer variant="blue" icon={TrendingUp} />
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase">
                  Aujourd'hui
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              2 640 000 GNF
            </p>
            <p className="text-sm text-gray-600">Ventes du jour</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Produit</h3>
              <Badge variant="success">En stock</Badge>
            </div>
            <p className="text-gray-600 mb-4">
              Un produit avec un badge de statut
            </p>
            <Button size="sm" variant="secondary">
              Voir détails
            </Button>
          </Card>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Button</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Variant: Primary</p>
            <div className="flex gap-3">
              <Button variant="primary" size="sm">
                Small
              </Button>
              <Button variant="primary" size="md">
                Medium
              </Button>
              <Button variant="primary" size="lg">
                Large
              </Button>
              <Button variant="primary" size="md" disabled>
                Disabled
              </Button>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">Variant: Secondary</p>
            <div className="flex gap-3">
              <Button variant="secondary" size="sm">
                Small
              </Button>
              <Button variant="secondary" size="md">
                Medium
              </Button>
              <Button variant="secondary" size="lg">
                Large
              </Button>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">Variant: Ghost</p>
            <div className="flex gap-3">
              <Button variant="ghost" size="sm">
                Small
              </Button>
              <Button variant="ghost" size="md">
                Medium
              </Button>
              <Button variant="ghost" size="lg">
                Large
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Badge</h2>
        <div className="flex gap-3">
          <Badge variant="success">Vendu</Badge>
          <Badge variant="info">En cours</Badge>
          <Badge variant="warning">Stock bas</Badge>
          <Badge variant="success">+15%</Badge>
          <Badge variant="info">Nouveau</Badge>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          IconContainer
        </h2>
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <IconContainer variant="blue" icon={TrendingUp} />
            <p className="text-xs text-gray-600">Blue</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <IconContainer variant="green" icon={Package} />
            <p className="text-xs text-gray-600">Green</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <IconContainer variant="violet" icon={Users} />
            <p className="text-xs text-gray-600">Violet</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <IconContainer variant="orange" icon={AlertCircle} />
            <p className="text-xs text-gray-600">Orange</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Composition Complète
        </h2>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <IconContainer variant="green" icon={Package} />
              <div>
                <h3 className="text-lg font-semibold">Produit Premium</h3>
                <p className="text-sm text-gray-600">SKU: PRD-001</p>
              </div>
            </div>
            <Badge variant="success">Actif</Badge>
          </div>

          <div className="space-y-3 mb-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Prix:</span>
              <span className="font-semibold">50 000 GNF</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Stock:</span>
              <span className="font-semibold">125 unités</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Catégorie:</span>
              <span className="font-semibold">Électronique</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="primary" size="md">
              Modifier
            </Button>
            <Button variant="secondary" size="md">
              Voir détails
            </Button>
            <Button variant="ghost" size="md">
              Historique
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
};
