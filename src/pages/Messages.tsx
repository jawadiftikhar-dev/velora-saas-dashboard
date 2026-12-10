import { Fragment, useMemo, useRef, useState } from 'react';
import { ChevronLeft, MessageSquare, MoreHorizontal, Plus, Search, Send, Trash2, MailOpen } from 'lucide-react';
import type { Conversation } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, formatDate, formatDateTime, timeAgo, uid } from '@/lib/utils';
import { Avatar, Badge, Button, Card, Field, Input, Select, Textarea } from '@/components/ui/primitives';
import { ConfirmDialog, Dropdown, MenuItem, MenuSeparator, Modal } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';

const dayLabel = (iso: string) => {
  const start = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((start(new Date()) - start(new Date(iso))) / 86_400_000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return formatDate(iso, { month: 'long', day: 'numeric' });
};

export default function Messages() {
  const { state, addItem, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [newForm, setNewForm] = useState({ participantId: '', subject: '', firstMessage: '' });
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selected = state.conversations.find((conversation) => conversation.id === selectedId) ?? null;
  const participant = selected ? state.members.find((member) => member.id === selected.participantId) : null;

  const conversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.conversations.filter((conversation) => {
      const person = state.members.find((member) => member.id === conversation.participantId);
      const last = conversation.messages[conversation.messages.length - 1]?.body ?? '';
      return !q || conversation.subject.toLowerCase().includes(q) || person?.name.toLowerCase().includes(q) || last.toLowerCase().includes(q);
    });
  }, [state.conversations, state.members, search]);

  const selectableMembers = state.members.filter((member) => member.email !== state.profile.email);

  const openConversation = (conversation: Conversation) => {
    setSelectedId(conversation.id);
    if (conversation.unread > 0) updateItem('conversations', conversation.id, { unread: 0 });
    requestAnimationFrame(() => {
      const node = scrollRef.current;
      if (node) node.scrollTop = node.scrollHeight;
    });
  };

  const sendMessage = () => {
    const body = draft.trim();
    if (!body || !selected) return;
    updateItem('conversations', selected.id, {
      messages: [...selected.messages, { id: uid('msg'), authorId: 'me', body, createdAt: new Date().toISOString() }],
      unread: 0,
    });
    setDraft('');
    requestAnimationFrame(() => {
      const node = scrollRef.current;
      if (node) node.scrollTop = node.scrollHeight;
    });
  };

  const renderedMessages = useMemo(() => {
    let last = '';
    return (selected?.messages ?? []).map((message) => {
      const label = dayLabel(message.createdAt);
      const divider = label !== last ? label : null;
      last = label;
      return { ...message, divider };
    });
  }, [selected?.messages]);

  const totalUnread = state.conversations.reduce((sum, conversation) => sum + conversation.unread, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">Messages</h1>
          <p className="mt-1 text-[13px] text-muted">{totalUnread ? `${totalUnread} unread message${totalUnread > 1 ? 's' : ''} in your inbox.` : 'Your team conversations, all in one place.'}</p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => { setNewForm({ participantId: selectableMembers[0]?.id ?? '', subject: '', firstMessage: '' }); setNewOpen(true); }}>
          New message
        </Button>
      </div>

      <Card className="flex h-[calc(100dvh-210px)] min-h-[480px] overflow-hidden">
        <div className={cn('w-full shrink-0 flex-col border-r border-line md:flex md:w-[300px] lg:w-[330px]', selected ? 'hidden' : 'flex')}>
          <div className="flex items-center justify-between border-b border-line px-3.5 py-3">
            <h2 className="text-[13px] font-semibold text-fg">Inbox</h2>
            <div className="flex items-center gap-1.5">
              <Badge variant={totalUnread ? 'brand' : 'neutral'}>{totalUnread ? `${totalUnread} unread` : 'All read'}</Badge>
              <Button variant="ghost" size="icon-sm" aria-label="New message" onClick={() => { setNewForm({ participantId: selectableMembers[0]?.id ?? '', subject: '', firstMessage: '' }); setNewOpen(true); }}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <div className="border-b border-line px-3 py-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations…"
                aria-label="Search conversations"
                className="h-8 w-full rounded-lg border border-line bg-bg/60 pl-8 pr-3 text-[11.5px] text-fg outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {conversations.length === 0 ? (
              <EmptyState
                icon={<MessageSquare className="h-5 w-5" />}
                title="No conversations"
                description={search ? 'No conversations match your search.' : 'Start a conversation with your team.'}
                action={
                  <Button variant="secondary" size="sm" onClick={() => { setSearch(''); setNewOpen(true); }}>
                    New message
                  </Button>
                }
              />
            ) : (
              conversations.map((conversation) => {
                const person = state.members.find((member) => member.id === conversation.participantId);
                const last = conversation.messages[conversation.messages.length - 1];
                const preview = last ? `${last.authorId === 'me' ? 'You: ' : ''}${last.body}` : 'No messages yet';
                return (
                  <button
                    key={conversation.id}
                    onClick={() => openConversation(conversation)}
                    className={cn(
                      'flex w-full items-start gap-2.5 border-b border-line px-3.5 py-3 text-left transition-colors hover:bg-fg/[0.03]',
                      selectedId === conversation.id && 'bg-brand/[0.05]',
                    )}
                  >
                    <div className="relative shrink-0">
                      <Avatar name={person?.name ?? 'Unknown'} color={person?.avatarColor} size="md" />
                      <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-positive ring-2 ring-surface" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[11.5px] font-semibold text-fg">{person?.name ?? 'Unknown'}</p>
                        <span className="shrink-0 text-[9px] text-faint">{last ? timeAgo(last.createdAt) : ''}</span>
                      </div>
                      <p className="truncate text-[10.5px] font-medium text-muted">{conversation.subject}</p>
                      <p className="mt-0.5 truncate text-[10px] text-faint">{preview}</p>
                    </div>
                    {conversation.unread > 0 && (
                      <span className="mt-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-semibold text-white">
                        {conversation.unread}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className={cn('min-w-0 flex-1 flex-col', selected ? 'flex' : 'hidden md:flex')}>
          {selected && participant ? (
            <>
              <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
                <button className="rounded-md p-1 text-muted hover:bg-fg/5 hover:text-fg md:hidden" aria-label="Back to inbox" onClick={() => setSelectedId(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <Avatar name={participant.name} color={participant.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[12px] font-semibold text-fg">{participant.name}</p>
                    <span className="h-1.5 w-1.5 rounded-full bg-positive" aria-label="Online" />
                  </div>
                  <p className="truncate text-[10px] text-muted">{selected.subject} · {participant.department}</p>
                </div>
                <Dropdown
                  width="w-40"
                  trigger={
                    <button aria-label="Conversation actions" className="rounded-md p-1.5 text-faint transition-colors hover:bg-fg/5 hover:text-fg">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  }
                >
                  <MenuItem
                    icon={<MailOpen className="h-3.5 w-3.5" />}
                    onClick={() => {
                      updateItem('conversations', selected.id, { unread: selected.unread + 1 });
                      toast({ title: 'Marked as unread', variant: 'success' });
                    }}
                  >
                    Mark unread
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem danger icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(selected)}>Delete conversation</MenuItem>
                </Dropdown>
              </div>

              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-bg/30 px-4 py-4 scrollbar-thin">
                {selected.messages.length === 0 ? (
                  <EmptyState
                    icon={<MessageSquare className="h-5 w-5" />}
                    title="No messages yet"
                    description={`Say hello to ${participant.name.split(' ')[0]} to start the conversation.`}
                  />
                ) : (
                  renderedMessages.map((message) => {
                    const mine = message.authorId === 'me';
                    const author = state.members.find((member) => member.id === message.authorId);
                    return (
                      <Fragment key={message.id}>
                        {message.divider && (
                          <div className="flex items-center gap-2 py-1">
                            <span className="h-px flex-1 bg-line" />
                            <span className="text-[9px] font-medium uppercase tracking-wide text-faint">{message.divider}</span>
                            <span className="h-px flex-1 bg-line" />
                          </div>
                        )}
                        <div className={cn('flex items-end gap-1.5', mine ? 'justify-end' : 'justify-start')}>
                          {!mine && <Avatar name={author?.name ?? participant.name} color={author?.avatarColor ?? participant.avatarColor} size="xs" />}
                          <div className={cn('max-w-[78%] sm:max-w-[70%]')}>
                            {!mine && <p className="mb-0.5 ml-1 text-[9px] font-medium text-faint">{author?.name ?? participant.name}</p>}
                            <div
                              className={cn(
                                'rounded-2xl px-3 py-2 text-[11.5px] leading-relaxed shadow-sm',
                                mine ? 'rounded-br-md bg-brand text-white' : 'rounded-bl-md border border-line bg-surface text-fg',
                              )}
                            >
                              {message.body}
                            </div>
                            <p className={cn('mt-0.5 text-[9px] text-faint', mine ? 'text-right' : 'ml-1')}>{formatDateTime(message.createdAt)}</p>
                          </div>
                        </div>
                      </Fragment>
                    );
                  })
                )}
              </div>

              <div className="border-t border-line p-2.5">
                <div className="flex items-end gap-2 rounded-xl border border-line bg-surface p-1.5 shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        sendMessage();
                      }
                    }}
                    rows={1}
                    placeholder={`Message ${participant.name.split(' ')[0]}…`}
                    aria-label="Message body"
                    className="max-h-28 min-h-[28px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[11.5px] text-fg outline-none placeholder:text-faint"
                  />
                  <Button variant="primary" size="icon-sm" aria-label="Send message" disabled={!draft.trim()} onClick={sendMessage}>
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <p className="mt-1 px-1 text-[9px] text-faint">Press Enter to send · Shift + Enter for a new line</p>
              </div>
            </>
          ) : (
            <EmptyState
              className="flex-1"
              icon={<MessageSquare className="h-5 w-5" />}
              title="Select a conversation"
              description="Choose a thread from your inbox or start a new conversation with a teammate."
              action={<Button variant="primary" size="sm" onClick={() => { setNewForm({ participantId: selectableMembers[0]?.id ?? '', subject: '', firstMessage: '' }); setNewOpen(true); }}>New message</Button>}
            />
          )}
        </div>
      </Card>

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New conversation"
        description="Send a direct message to someone in your workspace."
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!newForm.participantId}
              onClick={() => {
                if (!newForm.participantId) return;
                const id = uid('conv');
                addItem('conversations', {
                  id,
                  participantId: newForm.participantId,
                  subject: newForm.subject.trim() || 'New conversation',
                  messages: newForm.firstMessage.trim()
                    ? [{ id: uid('msg'), authorId: 'me', body: newForm.firstMessage.trim(), createdAt: new Date().toISOString() }]
                    : [],
                  unread: 0,
                });
                setSelectedId(id);
                setNewOpen(false);
                setNewForm({ participantId: '', subject: '', firstMessage: '' });
                toast({ title: 'Conversation started', variant: 'success' });
              }}
            >
              Start conversation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="To">
            <Select value={newForm.participantId} onChange={(event) => setNewForm({ ...newForm, participantId: event.target.value })}>
              <option value="">Select a teammate…</option>
              {selectableMembers.map((member) => (
                <option key={member.id} value={member.id}>{member.name} · {member.department}</option>
              ))}
            </Select>
          </Field>
          <Field label="Subject">
            <Input value={newForm.subject} onChange={(event) => setNewForm({ ...newForm, subject: event.target.value })} placeholder="What’s it about?" />
          </Field>
          <Field label="First message (optional)">
            <Textarea rows={3} value={newForm.firstMessage} onChange={(event) => setNewForm({ ...newForm, firstMessage: event.target.value })} placeholder="Write a note…" />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          removeItem('conversations', deleteTarget.id);
          if (selectedId === deleteTarget.id) setSelectedId(null);
          toast({ title: 'Conversation deleted', variant: 'success' });
        }}
        title="Delete conversation"
        description={`“${deleteTarget?.subject}” and all its messages will be removed for you.`}
        confirmLabel="Delete conversation"
      />
    </div>
  );
}
