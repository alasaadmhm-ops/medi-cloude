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
    const controller = React.useRef(new AbortController())
    const repository = React.useMemo(() => new CrudRepository<SelectOption>(endpoint, paginated), [endpoint, paginated])
    const loadingRef = React.useRef(false)

    // Update loading ref when loading state changes
    React.useEffect(() => {
        loadingRef.current = loading
    }, [loading])

    // Handle adding new option
    const addOption = React.useCallback((newOption: SelectOption) => {
        setOptions(prev => {
            const newOptions = [newOption, ...prev]
            onOptionsChange?.(newOptions)
            return newOptions
        })
        if (onAddOption) {
            onAddOption(newOption)
        }
    }, [onAddOption])

    // Expose addOption through ref
    React.useImperativeHandle(selectRef, () => ({
        addOption
    }), [addOption])



    React.useEffect(() => {
        return () => {
            controller.current.abort()
        }
    }, [])

    // Load initial data when component mounts or search query changes
    React.useEffect(() => {
        let timeoutId: NodeJS.Timeout
        
        const loadData = async () => {
            if (loadingRef.current) return
            
            try {
                setLoading(true)
                // Clear options when starting a new search
                if (searchable && searchQuery.trim()) {
                    setOptions([])
                }
                
                let result: { data: SelectOption[], total: number }
                
                if (searchable && searchQuery.trim()) {
                    // Use search endpoint when query exists and searchable is enabled
                    result = await repository.search(searchQuery, {
                        pagination: paginated ? {
                            page: 1,
                            perPage: 50
                        } : null
                    }, { signal: controller.current.signal })
                } else {
                    // Use regular findMany when no search query or searchable is disabled
                    const response = await repository.findMany({
                        pagination: paginated ? {
                            page: 1,
                            perPage: 50
                        } : null
                    }, { signal: controller.current.signal }) as { data: SelectOption[], total: number }
                    result = response
                }
                
                const newOptions = result.data || []
                setOptions(newOptions)
                onOptionsChange?.(newOptions)
                setHasMore(paginated && newOptions.length < result.total)
                setPage(1)
                
            } catch (error) {
                console.error(`Failed to search data from ${endpoint}:`, error)
                setOptions([])
                onOptionsChange?.([])
            } finally {
                setLoading(false)
            }
        }

        if (dontFetch) {
            setOptions(initialOptions)
            onOptionsChange?.(initialOptions)
            return
        }

        timeoutId = setTimeout(loadData, 300)
        
        return () => {
            clearTimeout(timeoutId)
        }
    }, [searchQuery, repository, endpoint, searchable, dontFetch, refreshTrigger])

    // Handle search input change
    const handleSearchChange = (search: string) => {
        setSearchQuery(search)
    }

    // Load more data on scroll
    const handleLoadMore = React.useCallback(async () => {
        if (loadingRef.current || !hasMore || !paginated) return

        if (dontFetch) {
            return
        }
        
        const nextPage = page + 1
        
        try {
            setLoading(true)
            
            let result: { data: SelectOption[], total: number }
            
            if (searchable && searchQuery.trim()) {
                // Use search endpoint when query exists and searchable is enabled
                result = await repository.search(searchQuery, {
                    pagination: paginated ? {
                        page: nextPage,
                        perPage: 50
                    } : null
                }, { signal: controller.current.signal })
            } else {
                // Use regular findMany when no search query or searchable is disabled
                const response = await repository.findMany({
                    pagination: paginated ? {
                        page: nextPage,
                        perPage: 50
                    } : null
                }, { signal: controller.current.signal }) as { data: SelectOption[], total: number }
                result = response
            }
            
            const newOptions = result.data || []
            setOptions(prev => {
                const updatedOptions = [...prev, ...newOptions]
                onOptionsChange?.(updatedOptions)
                return updatedOptions
            })
            
            // Calculate total by looking at current page and items per page
            const totalLoadedItems = (nextPage * 50) - 50 + newOptions.length
            setHasMore(paginated && totalLoadedItems < result.total)
            setPage(nextPage)
            
        } catch (error) {
            console.error(`Failed to load more data from ${endpoint}:`, error)
        } finally {
            setLoading(false)
        }
    }, [hasMore, page, searchQuery, repository, endpoint, searchable])

    // Handle selection
    const handleSelect = (selectedValue: string) => {
        // Handle "none" option selection
        if (selectedValue === '__none__') {
            onChange(null as unknown as T);
            if (!multiple) {
                setOpen(false);
            }
            return;
        }

        if (multiple) {
            const currentValues = Array.isArray(value) ? value : [] as string[];
            let newValues: string[];
            
            if (returnObject) {
                // For returnObject with multiple, check against both object values and string values
                const isCurrentlySelected = currentValues.some(v => {
                    if (typeof v === 'object' && v !== null) {
                        return v[valueKey]?.toString() === selectedValue;
                    }
                    return v?.toString() === selectedValue;
                });
                
                if (isCurrentlySelected) {
                    newValues = ((currentValues as any[]).filter(v => {
                        if (typeof v === 'object' && v !== null) {
                            return v[valueKey]?.toString() !== selectedValue;
                        }
                        return v?.toString() !== selectedValue;
                    }).map((v: any) => typeof v === 'object' ? v[valueKey]?.toString() : v?.toString()).filter(Boolean)) as string[];
                } else {
                    const mappedValues = (currentValues as any[]).map((v: any) => typeof v === 'object' ? v[valueKey]?.toString() : v?.toString()).filter(Boolean);
                    newValues = [...mappedValues, selectedValue];
                }
            } else {
                if (currentValues.includes(selectedValue)) {
                    newValues = currentValues.filter(v => v !== selectedValue);
                } else {
                    newValues = [...currentValues, selectedValue];
                }
            }
            
            if (returnObject) {
                const selectedObjects = options.filter(option => 
                    newValues.includes(option[valueKey].toString())
                );
                onChange(selectedObjects as T);
            } else {
                onChange(newValues as T);
            }
        } else {
            // Check if currently selected (handles both object and single value)
            const isCurrentlySelected = returnObject 
                ? (typeof value === 'object' && value !== null 
                    ? (value as Record<string, any>)[valueKey]?.toString() === selectedValue
                    : value?.toString() === selectedValue)
                : value === selectedValue;

            if (returnObject) {
                const selectedObject = isCurrentlySelected ? null : 
                    options.find(option => option[valueKey].toString() === selectedValue);
                onChange((selectedObject || '') as T);
            } else {
                onChange(isCurrentlySelected ? '' as T : selectedValue as T);
            }
            setOpen(false);
        }
    }

    // Find selected option(s) for display
    const selectedOptions = multiple
        ? options.filter(option => {
            if (returnObject && Array.isArray(value)) {
                return value.some(v => {
                    if (typeof v === 'object' && v !== null) {
                        return v[valueKey]?.toString() === option[valueKey]?.toString();
                    }
                    return v?.toString() === option[valueKey]?.toString();
                });
            }
            return Array.isArray(value) && value.includes(option[valueKey].toString());
        })
        : options.find(option => {
            if (returnObject) {
                if (typeof value === 'object' && value !== null) {
                    return (value as Record<string, any>)[valueKey]?.toString() === option[valueKey]?.toString();
                }
                // Handle single value when returnObject is true
                return option[valueKey].toString() === value?.toString();
            }
            return option[valueKey].toString() === value;
        });

    // Handle scroll in command list
    const handleScroll = React.useCallback((event: React.UIEvent<HTMLDivElement>) => {
        const target = event.currentTarget
        const { scrollTop, scrollHeight, clientHeight } = target
        
        // Load more when scrolled to bottom (with 10px threshold)
        if (scrollHeight - scrollTop <= clientHeight + 10 && hasMore && !loading) {
            handleLoadMore()
        }
    }, [hasMore, loading, handleLoadMore])

    return (
        <div className="flex items-center gap-2">
            <Popover modal={true} open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn("w-full flex-1 justify-between", className)}
                        disabled={disabled}
                    >
                        {multiple
                            ? (Array.isArray(value) && value.length > 0
                                ? `${value.length} selected`
                                : placeholder)
                            : (value === null && emptyOption
                                ? emptyOptionText
                                : (selectedOptions
                                    ? (typeof labelKey === 'function' ? labelKey(selectedOptions as SelectOption) : (selectedOptions as SelectOption)[labelKey])
                                    : placeholder))
                        }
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
                        <CommandList onScroll={handleScroll} className="max-h-[200px] w-full">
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
                                    const optionValue = option[valueKey].toString();
                                    const isSelected = multiple
                                        ? Array.isArray(value) && (returnObject 
                                            ? value.some(v => {
                                                if (typeof v === 'object' && v !== null) {
                                                    return v[valueKey]?.toString() === optionValue;
                                                }
                                                return v?.toString() === optionValue;
                                            })
                                            : value.includes(optionValue))
                                        : returnObject 
                                            ? (typeof value === 'object' && value !== null 
                                                ? (value as Record<string, any>)[valueKey]?.toString() === optionValue
                                                : value?.toString() === optionValue)
                                            : value === optionValue;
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
                                    );
                                })}
                                {loading && options.length > 0 && (
                                    <div className="flex items-center justify-center py-2 w-full">
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        <span className="text-sm text-muted-foreground">Loading more...</span>
                                    </div>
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
                    disabled={disabled}
                >
                    <Plus className="h-4 w-4 mr-1" />
                    {addButtonText}
                </Button>
            )}
        </div>
    )
}
