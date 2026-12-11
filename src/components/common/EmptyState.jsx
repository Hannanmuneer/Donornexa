import {Inbox} from "lucide-react";
export default function EmptyState({title="No records found",description="There is no data to display yet."}){return <div className="emptyState"><Inbox size={34}/><strong>{title}</strong><p>{description}</p></div>}
