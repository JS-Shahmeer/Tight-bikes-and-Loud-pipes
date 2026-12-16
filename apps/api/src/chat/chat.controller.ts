import { Body, Controller, Get, Inject, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser, zod, type AuthUser } from '../common/http';
import { ChatService } from './chat.service';

const send = z.object({ body: z.string().trim().min(1).max(2000) });
const since = z.object({ after: z.coerce.date().optional() });

@Controller('v1')
export class ChatController {
  constructor(@Inject(ChatService) private readonly chat: ChatService) {}

  @Get('chats')
  threads(@CurrentUser() u: AuthUser) {
    return this.chat.threads(u.id);
  }

  @Get('bookings/:id/messages')
  messages(
    @CurrentUser() u: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query(zod(since)) q: z.infer<typeof since>,
  ) {
    return this.chat.messages(u.id, id, q.after);
  }

  @Post('bookings/:id/messages')
  send(@CurrentUser() u: AuthUser, @Param('id', new ParseUUIDPipe()) id: string, @Body(zod(send)) b: z.infer<typeof send>) {
    return this.chat.send(u.id, id, b.body);
  }
}
