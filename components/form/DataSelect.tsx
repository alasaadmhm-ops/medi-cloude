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

interface SelectOption {
    [key: string]: any
}

interface DataSelectProps<T> {
    endpoint: string
    value?: T
    onChange: (value: T) => void
    placeholder?: string
    className?: string
    onAdd?: () => void
    addButtonText?: string
    emptyText?: string
    searchPlaceholder?: string
    disabled?: boolean
    labelKey?: string | ((item: any) => string)
    valueKey?: string
    searchable?: boolean
    options?: SelectOption[]
    dontFetch?: boolean
    multiple?: boolean
}

export default function DataSelect<T extends string | string[]>({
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
    multiple = false
}: DataSelectProps<T>) {
    const [open, setOpen] = React.useState(false)
    const [options, setOptions] = React.useState<SelectOption[]>(initialOptions || [])
    const [loading, setLoading] = React.useState(false)
    const [searchQuery, setSearchQuery] = React.useState('')
    const [hasMore, setHasMore] = React.useState(true)
    const [page, setPage] = React.useState(1)
    const controller = React.useRef(new AbortController())
    const repository = React.useMemo(() => new CrudRepository<SelectOption>(endpoint), [endpoint])
    const loadingRef = React.useRef(false)

    // Update loading ref when loading state changes
    React.useEffect(() => {
        loadingRef.current = loading
    }, [loading])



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
                
                let result: { data: SelectOption[], total: number }
                
                if (searchable && searchQuery.trim()) {
                    // Use search endpoint when query exists and searchable is enabled
                    result = await repository.search(searchQuery, {
                        pagination: {
                            page: 1,
                            perPage: 50
                        }
                    }, { signal: controller.current.signal })
                } else {
                    // Use regular findMany when no search query or searchable is disabled
                    const response = await repository.findMany({
                        pagination: {
                            page: 1,
                            perPage: 50
                        }
                    }, { signal: controller.current.signal }) as { data: SelectOption[], total: number }
                    result = response
                }
                
                const newOptions = result.data || []
                setOptions(newOptions)
                setHasMore(newOptions.length < result.total)
                setPage(1)
                
            } catch (error) {
                console.error(`Failed to search data from ${endpoint}:`, error)
                setOptions([])
            } finally {
                setLoading(false)
            }
        }

        if (dontFetch) {
            setOptions(initialOptions)
            return
        }

        timeoutId = setTimeout(loadData, 300)
        
        return () => {
            clearTimeout(timeoutId)
        }
    }, [searchQuery, repository, endpoint, searchable, dontFetch])

    // Handle search input change
    const handleSearchChange = (search: string) => {
        setSearchQuery(search)
    }

    // Load more data on scroll
    const handleLoadMore = React.useCallback(async () => {
        if (loadingRef.current || !hasMore) return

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
                    pagination: {
                        page: nextPage,
                        perPage: 50
                    }
                }, { signal: controller.current.signal })
            } else {
                // Use regular findMany when no search query or searchable is disabled
                const response = await repository.findMany({
                    pagination: {
                        page: nextPage,
                        perPage: 50
                    }
                }, { signal: controller.current.signal }) as { data: SelectOption[], total: number }
                result = response
            }
            
            const newOptions = result.data || []
            setOptions(prev => [...prev, ...newOptions])
            
            // Calculate total by looking at current page and items per page
            const totalLoadedItems = (nextPage * 50) - 50 + newOptions.length
            setHasMore(totalLoadedItems < result.total)
            setPage(nextPage)
            
        } catch (error) {
            console.error(`Failed to load more data from ${endpoint}:`, error)
        } finally {
            setLoading(false)
        }
    }, [hasMore, page, searchQuery, repository, endpoint, searchable])

    // Handle selection
    const handleSelect = (selectedValue: string) => {
        if (multiple) {
            const currentValues = Array.isArray(value) ? value : [] as string[];
            let newValues: string[];
            if (currentValues.includes(selectedValue)) {
                newValues = currentValues.filter(v => v !== selectedValue);
            } else {
                newValues = [...currentValues, selectedValue];
            }
            onChange(newValues as T);
        } else {
            onChange(selectedValue === value ? '' as T : selectedValue as T);
            setOpen(false);
        }
    }

    // Find selected option(s) for display
    const selectedOptions = multiple
        ? options.filter(option => Array.isArray(value) && value.includes(option[valueKey].toString()))
        : options.find(option => option[valueKey].toString() === value);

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
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn("w-full justify-between", className)}
                        disabled={disabled}
                    >
                        {multiple
                            ? (Array.isArray(value) && value.length > 0
                                ? `${value.length} selected`
                                : placeholder)
                            : (selectedOptions
                                ? (typeof labelKey === 'function' ? labelKey(selectedOptions as SelectOption) : (selectedOptions as SelectOption)[labelKey])
                                : placeholder)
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
                                {options.map((option) => {
                                    const optionValue = option[valueKey].toString();
                                    const isSelected = multiple
                                        ? Array.isArray(value) && value.includes(optionValue)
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
