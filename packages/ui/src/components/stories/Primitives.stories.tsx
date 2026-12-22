import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertCircle, Plus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Skeleton } from "../ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

/** The shadcn/ui primitives in packages/ui/src/components/ui, with the variants we use. */
const meta = { title: "Primitives/shadcn" } satisfies Meta;
export default meta;
type Story = StoryObj;

const variants = ["default", "secondary", "outline", "ghost", "link", "destructive"] as const;

export const Buttons: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <Button key={v} variant={v}>{v}</Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Add"><Plus /></Button>
        <Button disabled>Disabled</Button>
      </div>
    </div>
  ),
};

export const Badges: Story = {
  render: () => (
    <div className="flex gap-2">
      {(["default", "secondary", "outline", "destructive"] as const).map((v) => (
        <Badge key={v} variant={v}>{v}</Badge>
      ))}
    </div>
  ),
};

export const Cards: Story = {
  render: () => (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Card title</CardTitle>
        <CardDescription>Supporting text in the muted colour.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm">Card content.</CardContent>
      <CardFooter><Button size="sm">Action</Button></CardFooter>
    </Card>
  ),
};

export const Alerts: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-3">
      <Alert><AlertCircle /><AlertTitle>Heads up</AlertTitle><AlertDescription>A default alert.</AlertDescription></Alert>
      <Alert variant="destructive"><AlertCircle /><AlertTitle>Something failed</AlertTitle><AlertDescription>A destructive alert.</AlertDescription></Alert>
    </div>
  ),
};

export const InputsAndSkeletons: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Input aria-label="Example input" placeholder="Type here…" />
      <Separator />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  ),
};

export const Menus: Story = {
  render: () => (
    <TooltipProvider>
      <div className="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline">Open menu</Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild><Button variant="ghost">Hover me</Button></TooltipTrigger>
          <TooltipContent>A tooltip</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
};

export const Scrolling: Story = {
  render: () => (
    <ScrollArea className="h-48 w-64 rounded-md border">
      <div className="p-4 text-sm">
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} className="py-1">Row {i + 1}</div>
        ))}
      </div>
    </ScrollArea>
  ),
};
