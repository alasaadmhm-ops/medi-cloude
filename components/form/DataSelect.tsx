import * as React from 'react'
import { Check, ChevronsUpDown, Loader2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { CrudRepository } from '@/lib/repositories/crud.repository'

/**
 * Optimized DataSelect Component
 * 
 * Performance optimizations implemented:
 * 1. Memoized expensive derived values (selectedOptions, displayValue)
 * 2. useCallback for all handlers to prevent unnecessary re-renders
 * 3. Improved fetch handling with proper AbortController per request
 * 4. useDebounce hook instead of setTimeout-based debouncing
 * 5. IntersectionObserver for efficient infinite scrolling
 * 6. Centralized selection logic with utility functions
 * 7. Reduced render cycles with optimized state management
 */

// Utility functions for selection logic
const getSelectedValues = <T,>(
  value: T,
  multiple: boolean,
  returnObject: boolean,
  valueKey: keyof SelectOption
): string[] => {
  if (multiple && Array.isArray(value)) {
    return value.map((v: any) => 
      typeof v === 'object' && v !== null ? v[valueKey]?.toString() : v?.toString()
    ).filter(Boolean)
  }
  
  if (!multiple && value) {
    const stringValue = returnObject && typeof value === 'object' && value !== null
      ? (value as Record<string, any>)[valueKey]?.toString()
      : value?.toString()
    return stringValue ? [stringValue] : []
  }
  
  return []
}

const toggleValue = <T,>(
  currentValue: T,
  selectedValue: string,
  multiple: boolean,
  returnObject: boolean,
  valueKey: keyof SelectOption,
  options: SelectOption[]
): T => {
  if (multiple) {
    const currentValues = Array.isArray(currentValue) ? currentValue : []
    const currentStringValues = getSelectedValues(currentValue, true, returnObject, valueKey)
    
    let newStringValues: string[]
    if (currentStringValues.includes(selectedValue)) {
      newStringValues = currentStringValues.filter(v => v !== selectedValue)
    } else {
      newStringValues = [...currentStringValues, selectedValue]
    }
    
    if (returnObject) {
      const selectedObjects = options.filter(option => 
        newStringValues.includes(option[valueKey]?.toString())
      )
      return selectedObjects as T
    } else {
      return newStringValues as T
    }
  } else {
    const currentStringValue = getSelectedValues(currentValue, false, returnObject, valueKey)[0]
    const isCurrentlySelected = currentStringValue === selectedValue
    
    if (returnObject) {
      const selectedObject = isCurrentlySelected ? null : 
        options.find(option => option[valueKey]?.toString() === selectedValue)
      return (selectedObject || '') as T
    } else {
      return (isCurrentlySelected ? '' : selectedValue) as T
    }
  }
}

const mapToObjects = (
  values: string[],
  options: SelectOption[],
  valueKey: keyof SelectOption
): SelectOption[] => {
  return options.filter(option => 
    values.includes(option[valueKey]?.toString())
  )
}

// Custom hook for debouncing
const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = React.useState(value)

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export type SelectOption = Record<string, any>

interface DataSelectProps<T> {
    endpoint: string
    value?: T | null
    onChange: (value: T) => void
    placeholder?: string
    className?: string
    onAdd?: () => void
    addButtonText?: string
    emptyText?: string
    searchPlaceholder?: string
    disabled?: boolean
    labelKey?: string | ((item: any) => string)
    valueKey?: keyof SelectOption
    searchable?: boolean
    options?: SelectOption[]
    dontFetch?: boolean
    multiple?: boolean
    refreshTrigger?: number
    onAddOption?: (option: SelectOption) => void
    selectRef?:  React.RefObject<{ addOption: (option: SelectOption) => void } | null>
    returnObject?: boolean
    emptyOption?: boolean
    emptyOptionText?: string
    onOptionsChange?: (options: SelectOption[]) => void
    paginated?: boolean
}

export default function DataSelect<T extends string | string[] | Record<string, any> | Record<string, any>[] | null>({
    endpoint,
    value,
    onChange,
    placeholder = 'Select option',
    className,
    onAdd,
    addButtonText = 'Add',
    emptyText = 'No options found',
    searchPlaceholder = 'Search...',
    disabled = false,
    labelKey = 'name',
    valueKey = 'id',
    searchable = false,
    options: initialOptions = [],
    dontFetch = false,
    multiple = false,
    refreshTrigger = 0,
    onAddOption,
    selectRef,
    returnObject = false,
    emptyOption = false,
    emptyOptionText = 'None',
    onOptionsChange,
    paginated = true
}: DataSelectProps<T>) {
    const [open, setOpen] = React.useState(false)
    const [options, setOptions] = React.useState<SelectOption[]>(initialOptions || [])
    const [loading, setLoading] = React.useState(false)
    const [searchQuery, setSearchQuery] = React.useState('')
    const [hasMore, setHasMore] = React.useState(true)
    const [page, setPage] = React.useState(1)
    const abortControllerRef = React.useRef<AbortController | null>(null)
    const loadMoreObserverRef = React.useRef<IntersectionObserver | null>(null)
    const loadMoreTriggerRef = React.useRef<HTMLDivElement | null>(null)
    
    // Memoized repository instance
    const repository = React.useMemo(() => new CrudRepository<SelectOption>(endpoint, paginated), [endpoint, paginated])
    
    // Debounced search query for better performance
    const debouncedSearchQuery = useDebounce(searchQuery, 300)
    
    // Memoized selected options to avoid expensive filtering on every render
    const selectedOptions = React.useMemo(() => {
        if (multiple) {
            return options.filter(option => {
                const selectedValues = getSelectedValues(value, multiple, returnObject, valueKey)
                return selectedValues.includes(option[valueKey]?.toString())
            })
        } else {
            const selectedValues = getSelectedValues(value, multiple, returnObject, valueKey)
            return selectedValues.length > 0 
                ? options.find(option => option[valueKey]?.toString() === selectedValues[0])
                : undefined
        }
    }, [options, value, multiple, returnObject, valueKey])
    
    // Memoized display value for the trigger button
    const displayValue = React.useMemo(() => {
        if (multiple) {
            return Array.isArray(value) && value.length > 0 ? `${value.length} selected` : placeholder
        } else {
            if (value === null && emptyOption) {
                return emptyOptionText
            }
            if (selectedOptions) {
                return typeof labelKey === 'function' 
                    ? labelKey(selectedOptions as SelectOption) 
                    : (selectedOptions as SelectOption)[labelKey]
            }
            return placeholder
        }
    }, [multiple, value, placeholder, emptyOption, emptyOptionText, selectedOptions, labelKey])

    // Auto-select correct item when options are updated - optimized with memoized values
    React.useEffect(() => {
        if (!value || options.length === 0) return

        const findMatchingOption = () => {
            if (multiple && Array.isArray(value)) {
                if (returnObject) {
                    const needsConversion = value.some(v => typeof v !== 'object' || v === null)
                    
                    if (needsConversion) {
                        const currentStringValues = getSelectedValues(value, multiple, returnObject, valueKey)
                        const matchingOptions = mapToObjects(currentStringValues, options, valueKey)
                        
                        if (matchingOptions.length > 0) {
                            onChange(matchingOptions as T)
                        }
                    }
                }
            } else if (!multiple) {
                if (returnObject) {
                    const isValuePrimitive = typeof value !== 'object' || value === null
                    
                    if (isValuePrimitive && value) {
                        const matchingOption = options.find(option => 
                            option[valueKey]?.toString() === value?.toString()
                        )
                        
                        if (matchingOption) {
                            onChange(matchingOption as T)
                        }
                    }
                }
            }
        }

        findMatchingOption()
    }, [options, value, multiple, returnObject, valueKey, onChange])

    // Handle adding new option - memoized to prevent unnecessary re-renders
    const addOption = React.useCallback((newOption: SelectOption) => {
        setOptions(prev => {
            const newOptions = [newOption, ...prev]
            onOptionsChange?.(newOptions)
            return newOptions
        })
        onAddOption?.(newOption)
    }, [onAddOption, onOptionsChange])

    // Expose addOption through ref
    React.useImperativeHandle(selectRef, () => ({
        addOption
    }), [addOption])

    // Cleanup effect for aborting requests and observers
    React.useEffect(() => {
        return () => {
            abortControllerRef.current?.abort()
            loadMoreObserverRef.current?.disconnect()
        }
    }, [])

    // Load initial data when component mounts or debounced search query changes
    React.useEffect(() => {
        const loadData = async () => {
            if (loading) return
        
            // Abort previous request
            abortControllerRef.current?.abort()
            abortControllerRef.current = new AbortController()
            
            try {
                setLoading(true)
                
                // Clear options when starting a new search
                if (searchable && debouncedSearchQuery.trim()) {
                    setOptions([])
                }
                
                let result: { data: SelectOption[], total: number }
                
                if (searchable && debouncedSearchQuery.trim()) {
                    result = await repository.search(debouncedSearchQuery, {
                        pagination: paginated ? {
                            page: 1,
                            perPage: 50
                        } : null
                    }, { signal: abortControllerRef.current.signal })
                } else {
                    const response = await repository.findMany({
                        pagination: paginated ? {
                            page: 1,
                            perPage: 50
                        } : null
                    }, { signal: abortControllerRef.current.signal }) as { data: SelectOption[], total: number }
                    result = response
                }
                
                const newOptions = result.data || []
                setOptions(newOptions)
                onOptionsChange?.(newOptions)
                setHasMore(paginated && newOptions.length < result.total)
                setPage(1)
                
            } catch (error: any) {
                if (error.name !== 'AbortError') {
                console.error(`Failed to search data from ${endpoint}:`, error)
                setOptions([])
                onOptionsChange?.([])
                }
            } finally {
                setLoading(false)
            }
        }

        if (dontFetch) {
            setOptions(initialOptions)
            onOptionsChange?.(initialOptions)
            return
        }

        loadData()
    }, [debouncedSearchQuery, initialOptions, loading, onOptionsChange, repository, endpoint, searchable, dontFetch, refreshTrigger, paginated])

    

    // Handle search input change - memoized to prevent unnecessary re-renders
    const handleSearchChange = React.useCallback((search: string) => {
        setSearchQuery(search)
    }, [])

    // Load more data - optimized with new AbortController and memoized
    const handleLoadMore = React.useCallback(async () => {
        if (loading || !hasMore || !paginated || dontFetch) return
        
        const nextPage = page + 1
        
        // Create new AbortController for this request
        const loadMoreController = new AbortController()
        
        try {
            setLoading(true)
            
            let result: { data: SelectOption[], total: number }
            
            if (searchable && debouncedSearchQuery.trim()) {
                result = await repository.search(debouncedSearchQuery, {
                    pagination: paginated ? {
                        page: nextPage,
                        perPage: 50
                    } : null
                }, { signal: loadMoreController.signal })
            } else {
                const response = await repository.findMany({
                    pagination: paginated ? {
                        page: nextPage,
                        perPage: 50
                    } : null
                }, { signal: loadMoreController.signal }) as { data: SelectOption[], total: number }
                result = response
            }
            
            const newOptions = result.data || []
            setOptions(prev => {
                const updatedOptions = [...prev, ...newOptions]
                onOptionsChange?.(updatedOptions)
                return updatedOptions
            })
            
            const totalLoadedItems = (nextPage * 50) - 50 + newOptions.length
            setHasMore(paginated && totalLoadedItems < result.total)
            setPage(nextPage)
            
        } catch (error: any) {
            if (error.name !== 'AbortError') {
            console.error(`Failed to load more data from ${endpoint}:`, error)
            }
        } finally {
            setLoading(false)
        }
    }, [hasMore, loading, onOptionsChange, page, debouncedSearchQuery, repository, endpoint, searchable, paginated, dontFetch])

    // Setup IntersectionObserver for infinite scrolling
    React.useEffect(() => {
        if (!loadMoreTriggerRef.current || !hasMore || !paginated) return

        loadMoreObserverRef.current = new IntersectionObserver(
            (entries) => {
                const [entry] = entries
                if (entry.isIntersecting && !loading) {
                    handleLoadMore()
                }
            },
            { threshold: 0.1 }
        )

        loadMoreObserverRef.current.observe(loadMoreTriggerRef.current)

        return () => {
            loadMoreObserverRef.current?.disconnect()
        }
    }, [hasMore, loading, handleLoadMore, paginated])

    // Handle selection - optimized with utility functions and memoized
    const handleSelect = React.useCallback((selectedValue: string) => {
        // Handle "none" option selection
        if (selectedValue === '__none__') {
            onChange(null as unknown as T)
            if (!multiple) {
                setOpen(false)
            }
            return
        }

        // Use utility function for simplified selection logic
        const newValue = toggleValue(value, selectedValue, multiple, returnObject, valueKey, options)
        onChange(newValue as T)
        
        if (!multiple) {
            setOpen(false)
        }
    }, [value, multiple, returnObject, valueKey, options, onChange])

    // Memoized function to check if option is selected
    const isOptionSelected = React.useCallback((optionValue: string) => {
        const selectedValues = getSelectedValues(value, multiple, returnObject, valueKey)
        return selectedValues.includes(optionValue)
    }, [value, multiple, returnObject, valueKey])



    return (
        <div className="flex items-center gap-2">
            <Popover modal={true} open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn("w-full flex-1 justify-between", className)}
                        disabled={disabled || loading}
                    >
                        {displayValue}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="sm:max-w-full p-0" align="start">
                    <Command shouldFilter={false}> 
                        {searchable && (
                            <CommandInput 
                                placeholder={searchPlaceholder}
                                value={searchQuery}
                                onValueChange={handleSearchChange}
                            />
                        )}
                        <CommandList className="max-h-[200px] w-full">
                            <CommandEmpty>
                                {loading ? (
                                    <div className="flex items-center justify-center py-4">
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        <span>{searchable && searchQuery.trim() ? 'Searching...' : 'Loading...'}</span>
                                    </div>
                                ) : (
                                    emptyText
                                )}
                            </CommandEmpty>
                            <CommandGroup>
                                {emptyOption && !multiple && (
                                    <CommandItem
                                        key="__none__"
                                        value="__none__"
                                        onSelect={() => handleSelect('__none__')}
                                        onClick={() => handleSelect('__none__')}
                                        className="cursor-pointer"
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                value === null ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {emptyOptionText}
                                    </CommandItem>
                                )}
                                {options.map((option) => {
                                    const optionValue = option[valueKey].toString()
                                    const isSelected = isOptionSelected(optionValue)
                                    
                                    return (
                                        <CommandItem
                                            key={optionValue}
                                            value={optionValue}
                                            onSelect={() => handleSelect(optionValue)}
                                            onClick={() => handleSelect(optionValue)}
                                            className="cursor-pointer"
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    isSelected ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            {typeof labelKey === 'function' ? labelKey(option) : option[labelKey]}
                                        </CommandItem>
                                    )
                                })}
                                {loading && options.length > 0 && (
                                    <div className="flex items-center justify-center py-2 w-full">
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        <span className="text-sm text-muted-foreground">Loading more...</span>
                                    </div>
                                )}
                                {/* Intersection Observer trigger for infinite scrolling */}
                                {hasMore && !loading && paginated && options.length > 0 && (
                                    <div 
                                        ref={loadMoreTriggerRef}
                                        className="h-1 w-full"
                                        aria-hidden="true"
                                    />
                                )}
                                {!hasMore && options.length > 0 && (
                                    <div className="text-center py-2 text-sm text-muted-foreground border-t w-full">
                                        No more items
                                    </div>
                                )}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            
            {onAdd && (
                <Button
                    type="button"
                    variant="outline"
                    onClick={onAdd}
                    className="shrink-0"
                    size="sm"
                    disabled={disabled || loading}
                >
                    <Plus className="h-4 w-4 mr-1" />
                    {addButtonText}
                </Button>
            )}
        </div>
    )
}
