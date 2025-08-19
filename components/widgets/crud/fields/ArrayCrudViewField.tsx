import { ChevronDown, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

interface ArrayItem {
  [key: string]: any
}

interface ArrayCrudViewFieldProps {
  label: string
  value?: ArrayItem[]
  renderItem: (item: ArrayItem, index: number) => React.ReactNode
  emptyText?: string
}

export function ArrayCrudViewField({ 
  label, 
  value = [], 
  renderItem, 
  emptyText = 'No items' 
}: ArrayCrudViewFieldProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="w-full justify-start">
            {isExpanded ? <ChevronDown className="h-4 w-4 mr-2" /> : <ChevronRight className="h-4 w-4 mr-2" />}
            {label} ({value.length})
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="space-y-4 pt-4">
          {value.length > 0 ? (
            value.map((item, index) => (
              <Card key={index}>
                <CardHeader className="pb-2">
                  <h4 className="text-sm font-medium">{label.slice(0, -1)} {index + 1}</h4>
                </CardHeader>
                <CardContent>
                  {renderItem(item, index)}
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md text-center">
              {emptyText}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
