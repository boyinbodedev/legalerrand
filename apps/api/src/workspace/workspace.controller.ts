import { Controller, Post, Body, Get, Param, UseGuards, Request, Patch, Query } from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('v1/workspace')
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Post('draft')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER, UserRole.ADMIN, UserRole.FIRM)
  async createDraft(@Body() body: any) {
    return this.workspaceService.createDraft(body.matterId, body);
  }

  @Post('ai/generate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER, UserRole.ADMIN, UserRole.FIRM)
  async generateAIDraft(@Body() body: { matterId: string; prompt: string; context?: any }) {
    return this.workspaceService.generateLegalDraft(body.matterId, body.prompt, body.context);
  }

  @Get('matter/:matterId/vault')
  @UseGuards(JwtAuthGuard)
  async getMatterVault(@Param('matterId') matterId: string) {
    return this.workspaceService.getMatterVault(matterId);
  }

  @Get('document/:id/versions')
  @UseGuards(JwtAuthGuard)
  async getVersions(@Param('id') id: string) {
    return this.workspaceService.getVersions(id);
  }

  @Post('document/:id/version')
  @UseGuards(JwtAuthGuard)
  async createVersion(@Param('id') id: string, @Body() body: { s3Key: string; fileName: string }) {
    return this.workspaceService.createVersion(id, body.s3Key, body.fileName);
  }

  @Post('document/:id/sign/request')
  @UseGuards(JwtAuthGuard)
  async requestSignature(@Param('id') id: string, @Body() body: { email: string }) {
    return this.workspaceService.requestSignature(id, body.email);
  }

  @Patch('document/:id/sign/complete')
  @UseGuards(JwtAuthGuard)
  async markAsSigned(@Param('id') id: string) {
    return this.workspaceService.markAsSigned(id);
  }
}
