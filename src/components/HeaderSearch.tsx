'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { districts } from '@/lib/districts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandList,
} from '@/components/ui/command'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'

export default function HeaderSearch() {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const router = useRouter()

    // Build searchable list of districts and upazilas
    const searchResults = useMemo(() => {
        if (!search.trim()) return []

        const query = search.toLowerCase()
        const results: Array<{
            type: 'district' | 'upazila'
            name: string
            districtId: string
            upazilaId?: string
        }> = []

        districts.forEach((district) => {
            // Match district
            if (district.name.toLowerCase().includes(query)) {
                results.push({
                    type: 'district',
                    name: district.name,
                    districtId: district.id,
                })
            }

            // Match upazilas
            district.upazilas.forEach((upazila) => {
                if (upazila.nameEn.toLowerCase().includes(query) || upazila.nameBn.toLowerCase().includes(query)) {
                    results.push({
                        type: 'upazila',
                        name: `${upazila.nameEn} (${upazila.nameBn})`,
                        districtId: district.id,
                        upazilaId: upazila.id,
                    })
                }
            })
        })

        return results.slice(0, 8) // Limit to 8 results
    }, [search])

    const handleSelect = (item: any) => {
        setOpen(false)
        setSearch('')

        if (item.type === 'district') {
            router.push(`/district/${item.districtId}`)
        } else {
            router.push(`/district/${item.districtId}/${item.upazilaId}`)
        }
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-48 justify-start gap-2 text-muted-foreground hidden sm:flex"
                >
                    <Search className="h-4 w-4" />
                    <span className="text-xs">Search district...</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-0" align="end">
                <Command>
                    <div className="flex items-center border-b px-3 py-2">
                        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        <Input
                            placeholder="Search district or upazila..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="border-0 outline-none focus-visible:ring-0"
                        />
                    </div>
                    <CommandList>
                        <CommandEmpty>
                            {search && 'No results found.'}
                        </CommandEmpty>
                        {searchResults.length > 0 && (
                            <>
                                {/* Districts */}
                                <CommandGroup heading="Districts">
                                    {searchResults
                                        .filter(item => item.type === 'district')
                                        .map((item) => (
                                            <CommandItem
                                                key={`${item.districtId}`}
                                                value={item.districtId}
                                                onSelect={() => handleSelect(item)}
                                                className="cursor-pointer"
                                            >
                                                <Search className="mr-2 h-4 w-4" />
                                                {item.name}
                                            </CommandItem>
                                        ))}
                                </CommandGroup>

                                {/* Upazilas */}
                                {searchResults.some(item => item.type === 'upazila') && (
                                    <CommandGroup heading="Upazilas">
                                        {searchResults
                                            .filter(item => item.type === 'upazila')
                                            .map((item) => (
                                                <CommandItem
                                                    key={`${item.districtId}-${item.upazilaId}`}
                                                    value={`${item.districtId}-${item.upazilaId}`}
                                                    onSelect={() => handleSelect(item)}
                                                    className="cursor-pointer"
                                                >
                                                    <Search className="mr-2 h-4 w-4" />
                                                    {item.name}
                                                </CommandItem>
                                            ))}
                                    </CommandGroup>
                                )}
                            </>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
