import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number | string;
    isPositive: boolean;
  };
  icon?: LucideIcon;
  variant?: 'default' | 'primary' | 'danger';
  className?: string;
  children?: React.ReactNode;
}

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  variant = 'default',
  className,
  children
}: StatCardProps) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';

  return (
    <Card className={cn(
      "border-gray-100 shadow-sm transition-all hover:shadow-md",
      isPrimary && "bg-primary text-primary-foreground border-primary",
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className={cn(
          "text-xs font-bold uppercase tracking-wider",
          isPrimary ? "text-primary-foreground/80" : "text-gray-500"
        )}>
          {title}
        </CardTitle>
        {Icon && (
          <div className={cn(
            "p-2 rounded-md",
            isPrimary ? "bg-primary-foreground/20 text-primary-foreground" : 
            isDanger ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500"
          )}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-3 mb-1">
          <div className="text-2xl font-bold">
            {value}
          </div>
          {trend && (
            <div className={cn(
              "text-xs font-semibold px-1.5 py-0.5 rounded-sm flex items-center mb-1",
              isPrimary ? "bg-primary-foreground/20 text-primary-foreground" :
              trend.isPositive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
            )}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}
            </div>
          )}
        </div>
        
        {subtitle && (
          <p className={cn(
            "text-xs mt-2",
            isPrimary ? "text-primary-foreground/80" : "text-gray-500"
          )}>
            {subtitle}
          </p>
        )}

        {children && (
          <div className="mt-4">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
