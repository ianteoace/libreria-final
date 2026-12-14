import {
  Injectable,
  ConflictException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
  private readonly usersService: UsersService,
  private readonly jwtService: JwtService,
) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.usersService.create({
        name: dto.name,
        email: dto.email,
        passwordHash,
        city: dto.city,
      });

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        city: user.city,
      };
    } catch (error) {
      if (
  error instanceof Error &&
  'code' in error &&
  error.code === 11000
) {
  throw new ConflictException('El email ya esta registrado');
}

      throw error;
    }
  }
  async login(dto: LoginDto) {
  const user = await this.usersService.findByEmail(dto.email);

  if (!user) {
    throw new UnauthorizedException('Credenciales incorrectas');
  }

  const validPassword = await bcrypt.compare(
    dto.password,
    user.passwordHash,
  );

  if (!validPassword) {
    throw new UnauthorizedException('Credenciales incorrectas');
  }

const payload = {
  sub: user._id.toString(),
  email: user.email,
};

  return {
    accessToken: await this.jwtService.signAsync(payload),
  };
}
}