import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import { Globe } from "lucide-react";
import { useRouter } from "next/navigation";

export function LocaleSwitcher() {
    const router = useRouter();

    const handleLocaleChange = (locale: string) => {
        document.cookie = `locale=${locale}; path=/; max-age=31536000; SameSite=Lax`;
        router.refresh();
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="rounded-md p-2 hover:bg-muted">
                    <Globe className="h-5 w-5" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleLocaleChange('en')}>
                    <Globe className="h-5 w-5" />
                    <span>English</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLocaleChange('ar')}>
                    <Globe className="h-5 w-5" />
                    <span>العربية</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLocaleChange('sv')}>
                    <Globe className="h-5 w-5" />
                    <span>Svenska</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}